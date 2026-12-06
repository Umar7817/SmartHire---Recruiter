
import { useState, useEffect } from 'react';
import {
  Building2,
  Globe,
  Mail,
  Phone,
  MapPin,
  Save,
  Upload,
  BriefcaseBusiness
} from 'lucide-react';

import { supabase } from '../lib/supabase';

const defaultCompany = {
  name: '',
  email: '',
  phone: '',
  website: '',
  industry: 'Information Technology',
  size: '1-10 Employees',
  location: '',
  founded: '',
  description: ''
};

export default function CompanyProfile() {
  const [company, setCompany] = useState(defaultCompany);
  const [logo, setLogo] = useState('');
  const [logoFile, setLogoFile] = useState(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadCompany = async () => {
      try {
        const { data: { user }, error: userError } =
          await supabase.auth.getUser();

        if (userError) throw userError;
        if (!user) throw new Error('Please login again.');

        const { data, error } = await supabase
          .from('companies')
          .select('*')
          .eq('recruiter_id', user.id)
          .maybeSingle();

        if (error) throw error;

        if (data) {
          setCompany({
            name: data.name || '',
            email: data.email || '',
            phone: data.phone || '',
            website: data.website || '',
            industry: data.industry || 'Information Technology',
            size: data.size || '1-10 Employees',
            location: data.location || '',
            founded: data.founded ? String(data.founded) : '',
            description: data.description || ''
          });

          setLogo(data.logo_url || '');
        } else {
          setCompany({
            ...defaultCompany,
            email: user.email || ''
          });
        }
      } catch (error) {
        console.error('Company loading error:', error.message);
        alert('Unable to load company profile: ' + error.message);
      } finally {
        setLoading(false);
      }
    };

    loadCompany();
  }, []);

  const updateField = (e) => {
    setCompany((current) => ({
      ...current,
      [e.target.name]: e.target.value
    }));

    setSaved(false);
  };

  const handleLogo = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      alert('Please select PNG, JPG or WEBP image.');
      e.target.value = '';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert('Logo size should be less than 2 MB.');
      e.target.value = '';
      return;
    }

    setLogoFile(file);
    setLogo(URL.createObjectURL(file));
    setSaved(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);

    try {
      const { data: { user }, error: userError } =
        await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error('Please login again.');

      let logoUrl = logo;

      if (logoFile) {
        const extension = logoFile.name.split('.').pop().toLowerCase();
        const filePath = `${user.id}/company-logo.${extension}`;

        const { error: uploadError } = await supabase
          .storage
          .from('company-logos')
          .upload(filePath, logoFile, {
            upsert: true,
            contentType: logoFile.type
          });

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase
          .storage
          .from('company-logos')
          .getPublicUrl(filePath);

        logoUrl = publicUrlData.publicUrl;
      }

      const payload = {
        recruiter_id: user.id,
        name: company.name.trim(),
        email: company.email.trim(),
        phone: company.phone.trim(),
        website: company.website.trim(),
        industry: company.industry,
        size: company.size,
        location: company.location.trim(),
        founded: company.founded ? Number(company.founded) : null,
        description: company.description.trim(),
        logo_url: logoUrl || null,
        updated_at: new Date().toISOString()
      };

      const { error } = await supabase
        .from('companies')
        .upsert(payload, {
          onConflict: 'recruiter_id'
        });

      if (error) throw error;

      setLogo(logoUrl);
      setLogoFile(null);
      setSaved(true);
    } catch (error) {
      console.error('Company save error:', error.message);
      alert('Unable to save company profile: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-content">
        <div className="content-card">
          <p>Loading company profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-content company-page">
      <div className="welcome-section">
        <div>
          <h2>Company Profile</h2>
          <p>Manage your company's information and public identity.</p>
        </div>
      </div>

      <form onSubmit={handleSave}>
        <div className="content-card company-profile-card">
          <div className="company-section-heading">
            <div>
              <h3>Company Information</h3>
              <p>Update your company identity and details.</p>
            </div>
          </div>

          <div className="company-logo-section">
            <div className="company-logo-preview">
              {logo ? (
                <img src={logo} alt="Company logo" />
              ) : (
                <Building2 size={35} />
              )}
            </div>

            <div className="logo-upload-info">
              <strong>Company Logo</strong>
              <p>Upload your company logo. PNG or JPG, maximum 2 MB.</p>

              <label className="logo-upload-btn">
                <Upload size={15} />
                Upload Logo
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleLogo}
                  hidden
                />
              </label>
            </div>
          </div>

          <div className="company-form-grid">
            <div className="form-field">
              <label>Company Name *</label>
              <input
                name="name"
                value={company.name}
                onChange={updateField}
                required
              />
            </div>

            <div className="form-field">
              <label>Official Email *</label>
              <div className="company-input-icon">
                <Mail size={17} />
                <input
                  type="email"
                  name="email"
                  value={company.email}
                  onChange={updateField}
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label>Contact Number</label>
              <div className="company-input-icon">
                <Phone size={17} />
                <input
                  name="phone"
                  value={company.phone}
                  onChange={updateField}
                />
              </div>
            </div>

            <div className="form-field">
              <label>Company Website</label>
              <div className="company-input-icon">
                <Globe size={17} />
                <input
                  name="website"
                  value={company.website}
                  onChange={updateField}
                />
              </div>
            </div>

            <div className="form-field">
              <label>Industry</label>
              <select
                name="industry"
                value={company.industry}
                onChange={updateField}
              >
                <option>Information Technology</option>
                <option>Education</option>
                <option>Healthcare</option>
                <option>Finance</option>
                <option>Manufacturing</option>
                <option>Retail</option>
                <option>Other</option>
              </select>
            </div>

            <div className="form-field">
              <label>Company Size</label>
              <select
                name="size"
                value={company.size}
                onChange={updateField}
              >
                <option>1-10 Employees</option>
                <option>11-50 Employees</option>
                <option>50-200 Employees</option>
                <option>201-500 Employees</option>
                <option>500+ Employees</option>
              </select>
            </div>

            <div className="form-field">
              <label>Company Location</label>
              <div className="company-input-icon">
                <MapPin size={17} />
                <input
                  name="location"
                  value={company.location}
                  onChange={updateField}
                />
              </div>
            </div>

            <div className="form-field">
              <label>Founded Year</label>
              <input
                name="founded"
                type="number"
                min="1800"
                max="2100"
                value={company.founded}
                onChange={updateField}
              />
            </div>

            <div className="form-field full-width">
              <label>About Company</label>
              <textarea
                name="description"
                rows="5"
                value={company.description}
                onChange={updateField}
                placeholder="Tell candidates about your company..."
              />
            </div>
          </div>

          <div className="company-form-footer">
            {saved && (
              <span className="company-saved-message">
                ✓ Changes saved successfully!
              </span>
            )}

            <button
              type="submit"
              className="primary-btn"
              disabled={saving}
            >
              <Save size={17} />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </form>

      <div className="content-card company-summary-card">
        <div className="company-summary-icon">
          <BriefcaseBusiness size={22} />
        </div>
        <div>
          <h3>Recruitment Workspace</h3>
          <p>
            Your company profile helps candidates understand your organization
            before applying for opportunities.
          </p>
        </div>
      </div>
    </div>
  );
}
