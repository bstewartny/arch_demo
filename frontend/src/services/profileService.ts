import axios, { AxiosError } from 'axios';
import { UserProfile } from '../types';

export interface ProfileFormData {
  full_name: string;
  email: string;
  phone: string;
  notes: string;
}

export interface ProfileServiceError {
  message: string;
  statusCode?: number;
  detail?: string | any[];
  fieldErrors?: { [key: string]: string[] };
}

class ProfileService {
  private readonly API_BASE = '/api/profile';

  /**
   * Fetches the current user's profile
   * @returns Promise with the user profile
   * @throws ProfileServiceError on failure
   */
  async getProfile(): Promise<UserProfile> {
    try {
      const response = await axios.get<UserProfile>(this.API_BASE);
      return response.data;
    } catch (error) {
      throw this.handleError(error, 'Failed to load profile');
    }
  }

  /**
   * Updates the current user's profile
   * @param profileData - The profile data to update
   * @returns Promise with the updated user profile
   * @throws ProfileServiceError on failure
   */
  async updateProfile(profileData: ProfileFormData): Promise<UserProfile> {
    try {
      const response = await axios.post<UserProfile>(
        this.API_BASE,
        profileData,
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error, 'Failed to update profile');
    }
  }

  /**
   * Creates a new profile (if supported by the backend)
   * @param profileData - The profile data to create
   * @returns Promise with the created user profile
   * @throws ProfileServiceError on failure
   */
  async createProfile(profileData: ProfileFormData): Promise<UserProfile> {
    try {
      const response = await axios.put<UserProfile>(
        this.API_BASE,
        profileData,
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error, 'Failed to create profile');
    }
  }

  /**
   * Deletes the current user's profile (if supported by the backend)
   * @returns Promise that resolves when the profile is deleted
   * @throws ProfileServiceError on failure
   */
  async deleteProfile(): Promise<void> {
    try {
      await axios.delete(this.API_BASE);
    } catch (error) {
      throw this.handleError(error, 'Failed to delete profile');
    }
  }

  /**
   * Validates profile form data
   * @param formData - The form data to validate
   * @returns Object with validation results
   */
  validateProfileData(formData: ProfileFormData): {
    isValid: boolean;
    errors: Partial<ProfileFormData>
  } {
    const errors: Partial<ProfileFormData> = {};
    let isValid = true;

    // Validate full name
    if (!formData.full_name || formData.full_name.trim().length === 0) {
      errors.full_name = 'Full name is required';
      isValid = false;
    } else if (formData.full_name.length > 255) {
      errors.full_name = 'Full name must be less than 255 characters';
      isValid = false;
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email || formData.email.trim().length === 0) {
      errors.email = 'Email is required';
      isValid = false;
    } else if (!emailRegex.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
      isValid = false;
    } else if (formData.email.length > 255) {
      errors.email = 'Email must be less than 255 characters';
      isValid = false;
    }

    // Validate phone (optional but if provided, should be valid)
    if (formData.phone && formData.phone.trim().length > 0) {
      const phoneRegex = /^[\d\s\-+()]+$/;
      if (!phoneRegex.test(formData.phone)) {
        errors.phone = 'Please enter a valid phone number';
        isValid = false;
      } else if (formData.phone.length > 50) {
        errors.phone = 'Phone number must be less than 50 characters';
        isValid = false;
      }
    }

    // Validate notes (optional but has length limit)
    if (formData.notes && formData.notes.length > 1000) {
      errors.notes = 'Notes must be less than 1000 characters';
      isValid = false;
    }

    return { isValid, errors };
  }

  /**
   * Formats a user profile for display
   * @param profile - The profile to format
   * @returns Formatted profile data
   */
  formatProfileForDisplay(profile: UserProfile): {
    displayName: string;
    initials: string;
    formattedPhone: string;
    formattedDate: string;
  } {
    // Generate initials from full name
    const nameParts = profile.full_name.trim().split(' ');
    const initials = nameParts
      .map(part => part[0]?.toUpperCase() || '')
      .join('')
      .slice(0, 2);

    // Format phone number if present
    let formattedPhone = profile.phone || 'Not provided';
    if (profile.phone && profile.phone.match(/^\d{10}$/)) {
      // Format 10-digit phone numbers
      formattedPhone = profile.phone.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
    }

    // Format last updated date
    const formattedDate = new Date(profile.last_updated).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    return {
      displayName: profile.full_name,
      initials,
      formattedPhone,
      formattedDate,
    };
  }

  /**
   * Handles API errors and converts them to ProfileServiceError
   * @param error - The error from axios
   * @param defaultMessage - Default message if no specific error message is available
   * @returns ProfileServiceError
   */
  private handleError(error: unknown, defaultMessage: string): ProfileServiceError {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<{
        detail?: string | any[];
        message?: string;
        errors?: { [key: string]: string[] };
      }>;

      // Check if we have field-level validation errors (422 response)
      const fieldErrors = axiosError.response?.data?.errors;

      // Extract message from detail array if it's an array (common in validation responses)
      let message = defaultMessage;
      if (axiosError.response?.data?.detail) {
        if (Array.isArray(axiosError.response.data.detail) && axiosError.response.data.detail.length > 0) {
          // Extract the first error message from the detail array
          const firstError = axiosError.response.data.detail[0];
          message = firstError.msg || firstError.message || defaultMessage;
        } else if (typeof axiosError.response.data.detail === 'string') {
          message = axiosError.response.data.detail;
        }
      } else if (axiosError.response?.data?.message) {
        message = axiosError.response.data.message;
      }

      return {
        message,
        statusCode: axiosError.response?.status,
        detail: axiosError.response?.data?.detail,
        fieldErrors,
      };
    }

    // Handle non-Axios errors
    if (error instanceof Error) {
      return {
        message: error.message || defaultMessage,
      };
    }

    return {
      message: defaultMessage,
    };
  }

  /**
   * Checks if a profile exists for the current user
   * @returns Promise that resolves to true if profile exists, false otherwise
   */
  async profileExists(): Promise<boolean> {
    try {
      await this.getProfile();
      return true;
    } catch (error) {
      const profileError = error as ProfileServiceError;
      if (profileError.statusCode === 404) {
        return false;
      }
      throw error;
    }
  }
}

// Create and export a singleton instance
const profileService = new ProfileService();
export default profileService;