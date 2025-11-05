import React, { useEffect, useState } from 'react';
import authService from '../services/authService';
import { profileService, ProfileFormData, ProfileServiceError } from '../services';
import { UserProfile } from '../types';
import './Profile.css';

interface ProfileProps {
  onLogout: () => void;
}

const Profile: React.FC<ProfileProps> = ({ onLogout }) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState<ProfileFormData>({
    full_name: '',
    email: '',
    phone: '',
    notes: '',
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const profile = await profileService.getProfile();
      setProfile(profile);
      setFormData({
        full_name: profile.full_name,
        email: profile.email,
        phone: profile.phone || '',
        notes: profile.notes || '',
      });
    } catch (err) {
      const error = err as ProfileServiceError;
      setError(error.message);
      console.error('Error fetching profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setEditing(true);
  };

  const handleCancel = () => {
    if (profile) {
      setFormData({
        full_name: profile.full_name,
        email: profile.email,
        phone: profile.phone || '',
        notes: profile.notes || '',
      });
    }
    setFieldErrors({});
    setError(null);
    setEditing(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Clear previous errors
    setError(null);
    setFieldErrors({});

    // Validate form data before submission
    const validation = profileService.validateProfileData(formData);
    if (!validation.isValid) {
      // Convert validation errors to field errors
      const errors: { [key: string]: string } = {};
      Object.entries(validation.errors).forEach(([field, error]) => {
        errors[field] = error as string;
      });
      setFieldErrors(errors);
      return;
    }

    try {
      setSaving(true);
      setError(null);
      setFieldErrors({});
      const updatedProfile = await profileService.updateProfile(formData);
      setProfile(updatedProfile);
      setEditing(false);
    } catch (err) {
      const error = err as ProfileServiceError;

      // Check if we have field-level errors
      if (error.fieldErrors) {
        const errors: { [key: string]: string } = {};
        Object.entries(error.fieldErrors).forEach(([field, messages]) => {
          // Take the first error message for each field
          errors[field] = messages[0];
        });
        setFieldErrors(errors);
      } else {
        // Set general error if no field-specific errors
        setError(error.message);
      }

      console.error('Error updating profile:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });

    // Clear field error when user starts typing
    if (fieldErrors[name]) {
      setFieldErrors({
        ...fieldErrors,
        [name]: '',
      });
    }
  };

  if (loading) {
    return (
      <div className="profile-container">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-card">
        <div className="profile-header">
          <div>
            <h1>My Profile</h1>
            {authService.getUserInfo() && (
              <p className="username">Logged in as: <strong>{authService.getUserInfo()?.username}</strong></p>
            )}
          </div>
          <button className="logout-button" onClick={onLogout}>
            Logout
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        {profile && (
          <div className="profile-content">
            {!editing ? (
              <div className="profile-view">
                <div className="profile-field">
                  <label>Full Name</label>
                  <p>{profile.full_name}</p>
                </div>
                <div className="profile-field">
                  <label>Email</label>
                  <p>{profile.email}</p>
                </div>
                <div className="profile-field">
                  <label>Phone</label>
                  <p>{profileService.formatProfileForDisplay(profile).formattedPhone}</p>
                </div>
                <div className="profile-field">
                  <label>Notes</label>
                  <p className="notes-text">{profile.notes || 'No notes'}</p>
                </div>
                <div className="profile-field">
                  <label>Last Updated</label>
                  <p className="timestamp">
                    {profileService.formatProfileForDisplay(profile).formattedDate}
                  </p>
                </div>
                <button className="edit-button" onClick={handleEdit}>
                  Edit Profile
                </button>
              </div>
            ) : (
              <form className="profile-form" onSubmit={handleSubmit}>
                <div className="form-field">
                  <label htmlFor="full_name">Full Name</label>
                  <input
                    type="text"
                    id="full_name"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleChange}
                    required
                    className={fieldErrors.full_name ? 'error' : ''}
                  />
                  {fieldErrors.full_name && (
                    <span className="field-error">{fieldErrors.full_name}</span>
                  )}
                </div>
                <div className="form-field">
                  <label htmlFor="email">Email</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className={fieldErrors.email ? 'error' : ''}
                  />
                  {fieldErrors.email && (
                    <span className="field-error">{fieldErrors.email}</span>
                  )}
                </div>
                <div className="form-field">
                  <label htmlFor="phone">Phone</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className={fieldErrors.phone ? 'error' : ''}
                  />
                  {fieldErrors.phone && (
                    <span className="field-error">{fieldErrors.phone}</span>
                  )}
                </div>
                <div className="form-field">
                  <label htmlFor="notes">Notes</label>
                  <textarea
                    id="notes"
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    rows={4}
                    className={fieldErrors.notes ? 'error' : ''}
                  />
                  {fieldErrors.notes && (
                    <span className="field-error">{fieldErrors.notes}</span>
                  )}
                </div>
                <div className="form-actions">
                  <button
                    type="button"
                    className="cancel-button"
                    onClick={handleCancel}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="save-button"
                    disabled={saving}
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
