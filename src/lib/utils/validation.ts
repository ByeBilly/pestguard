// Validation utility functions for form fields

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Validate company name (required, min 2 characters)
 */
export function validateCompanyName(value: string): ValidationResult {
  if (!value || value.trim().length === 0) {
    return { isValid: false, error: 'Company name is required' };
  }
  if (value.trim().length < 2) {
    return { isValid: false, error: 'Company name must be at least 2 characters' };
  }
  return { isValid: true };
}

/**
 * Validate Australian Business Number (ABN)
 * Format: 11 digits, can include spaces
 * Validates checksum algorithm
 */
export function validateABN(value: string): ValidationResult {
  if (!value || value.trim().length === 0) {
    return { isValid: false, error: 'ABN is required' };
  }

  // Remove spaces and non-digits
  const digits = value.replace(/\s/g, '').replace(/\D/g, '');

  if (digits.length !== 11) {
    return { isValid: false, error: 'ABN must be 11 digits' };
  }

  // Validate ABN checksum
  const weights = [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
  let sum = 0;

  for (let i = 0; i < 11; i++) {
    const digit = parseInt(digits[i], 10);
    const weight = weights[i];
    
    if (i === 0) {
      sum += (digit - 1) * weight;
    } else {
      sum += digit * weight;
    }
  }

  if (sum % 89 !== 0) {
    return { isValid: false, error: 'Invalid ABN checksum' };
  }

  return { isValid: true };
}

/**
 * Validate phone number
 * Supports international formats with country codes
 */
export function validatePhoneNumber(value: string): ValidationResult {
  if (!value || value.trim().length === 0) {
    return { isValid: false, error: 'Phone number is required' };
  }

  // Remove spaces, dashes, parentheses
  const cleaned = value.replace(/[\s\-\(\)]/g, '');

  // Check for valid international format (+XX) or Australian format
  const internationalPattern = /^\+\d{1,3}\d{6,14}$/;
  const australianPattern = /^(0[2-478]\d{8}|04\d{8})$/;

  if (internationalPattern.test(cleaned) || australianPattern.test(cleaned)) {
    return { isValid: true };
  }

  return { isValid: false, error: 'Invalid phone number format. Use +61 2 1234 5678 or 02 1234 5678' };
}

/**
 * Validate email address
 */
export function validateEmail(value: string): ValidationResult {
  if (!value || value.trim().length === 0) {
    return { isValid: false, error: 'Email address is required' };
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (!emailPattern.test(value)) {
    return { isValid: false, error: 'Invalid email format' };
  }

  return { isValid: true };
}

/**
 * Validate technician name (required)
 */
export function validateTechnicianName(value: string): ValidationResult {
  if (!value || value.trim().length === 0) {
    return { isValid: false, error: 'Technician name is required' };
  }
  if (value.trim().length < 2) {
    return { isValid: false, error: 'Technician name must be at least 2 characters' };
  }
  return { isValid: true };
}

/**
 * Validate required field (generic)
 */
export function validateRequired(value: string, fieldName: string): ValidationResult {
  if (!value || value.trim().length === 0) {
    return { isValid: false, error: `${fieldName} is required` };
  }
  return { isValid: true };
}

/**
 * Validate pest species (comma-separated list)
 */
export function validatePestSpecies(value: string): ValidationResult {
  if (!value || value.trim().length === 0) {
    return { isValid: false, error: 'At least one pest species is required' };
  }
  
  const species = value.split(',').map(s => s.trim()).filter(Boolean);
  if (species.length === 0) {
    return { isValid: false, error: 'At least one pest species is required' };
  }
  
  return { isValid: true };
}