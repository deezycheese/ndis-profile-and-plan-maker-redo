import { ParticipantProfile, Goal, ShiftNote, User } from '../types';

const API_BASE = '/api';

// Helper for authenticated requests
const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
  const token = localStorage.getItem('ndis_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${url}`, { ...options, headers });
  if (!response.ok) {
    let errorMessage = 'Request failed';
    const clone = response.clone();
    try {
      const error = await response.json();
      errorMessage = error.error || errorMessage;
    } catch (e) {
      // If not JSON, maybe it's HTML (SPA fallback)
      try {
        const text = await clone.text();
        console.error('Non-JSON error response:', text.substring(0, 200));
        if (text.includes('<!DOCTYPE html>')) {
          errorMessage = 'Server returned HTML instead of JSON. Check API routes.';
        }
      } catch (textError) {
        console.error('Failed to read error response text');
      }
    }
    throw new Error(errorMessage);
  }
  return response.json();
};

// --- User Management ---

export const getCurrentUser = (): User | null => {
  try {
    const data = localStorage.getItem('ndis_user');
    return data ? JSON.parse(data) : null;
  } catch (e) {
    return null;
  }
};

export const registerUser = async (user: Partial<User>): Promise<{ user: User, token: string }> => {
  const data = await fetchWithAuth('/auth/register', {
    method: 'POST',
    body: JSON.stringify(user),
  });
  localStorage.setItem('ndis_token', data.token);
  localStorage.setItem('ndis_user', JSON.stringify(data.user));
  return data;
};

export const loginUser = async (email: string, password?: string): Promise<{ user: User, token: string }> => {
  const data = await fetchWithAuth('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  localStorage.setItem('ndis_token', data.token);
  localStorage.setItem('ndis_user', JSON.stringify(data.user));
  return data;
};

export const logoutUser = () => {
  localStorage.removeItem('ndis_token');
  localStorage.removeItem('ndis_user');
};

// --- Profile Management ---

export const getProfiles = async (): Promise<ParticipantProfile[]> => {
  try {
    return await fetchWithAuth('/profiles');
  } catch (e) {
    console.error('Failed to fetch profiles', e);
    return [];
  }
};

export const saveProfile = async (profile: ParticipantProfile): Promise<ParticipantProfile> => {
  return await fetchWithAuth('/profiles', {
    method: 'POST',
    body: JSON.stringify(profile),
  });
};

export const deleteProfile = async (profileId: string): Promise<void> => {
  await fetchWithAuth(`/profiles/${profileId}`, {
    method: 'DELETE',
  });
};

export const getProfileById = async (profileId: string): Promise<ParticipantProfile | undefined> => {
  const profiles = await getProfiles();
  return profiles.find(p => p.id === profileId);
};

export const updateParticipantData = async (
  profileId: string, 
  data: Partial<ParticipantProfile>
): Promise<ParticipantProfile> => {
  return await fetchWithAuth(`/profiles/${profileId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
};

// Helper to convert File to Base64
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};
