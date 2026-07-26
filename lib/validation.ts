// Comprehensive validation utilities for DIPO platform

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings?: string[];
}

// Email validation
export function validateEmail(email: string): ValidationResult {
  const errors: string[] = [];

  if (!email || email.trim() === '') {
    errors.push('Email is required');
    return { valid: false, errors };
  }

  if (email.length > 254) {
    errors.push('Email is too long (max 254 characters)');
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    errors.push('Please enter a valid email address');
  }

  return { valid: errors.length === 0, errors };
}

// Password validation
export function validatePassword(password: string): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!password || password.length === 0) {
    errors.push('Password is required');
    return { valid: false, errors };
  }

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }

  if (password.length > 128) {
    errors.push('Password is too long (max 128 characters)');
  }

  // Check for uppercase
  if (!/[A-Z]/.test(password)) {
    warnings.push('Password should contain at least one uppercase letter');
  }

  // Check for lowercase
  if (!/[a-z]/.test(password)) {
    warnings.push('Password should contain at least one lowercase letter');
  }

  // Check for numbers
  if (!/[0-9]/.test(password)) {
    warnings.push('Password should contain at least one number');
  }

  // Check for special characters
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    warnings.push('Password should contain at least one special character');
  }

  return { valid: errors.length === 0, errors, warnings };
}

// Phone number validation (Malawi format)
export function validatePhoneNumber(phone: string): ValidationResult {
  const errors: string[] = [];

  if (!phone || phone.trim() === '') {
    errors.push('Phone number is required');
    return { valid: false, errors };
  }

  const cleanPhone = phone.replace(/\s+/g, '').replace(/[-()+]/g, '');

  // Accept +265, 0, or just digits
  let normalizedPhone = cleanPhone;
  if (cleanPhone.startsWith('+265')) {
    normalizedPhone = '0' + cleanPhone.slice(4);
  }

  // Malawi phone format: should be 10 digits starting with 0
  if (!/^0\d{9}$/.test(normalizedPhone)) {
    errors.push('Invalid phone number format. Use Malawi format (e.g., 0123456789)');
  }

  // Validate against Malawi carriers
  const validPrefixes = ['01', '02', '03', '07', '08', '09']; // Common prefixes
  const prefix = normalizedPhone.slice(0, 2);
  if (!validPrefixes.includes(prefix)) {
    errors.push('Phone number does not match known Malawi carrier prefixes');
  }

  return { valid: errors.length === 0, errors };
}

// Full name validation
export function validateFullName(name: string): ValidationResult {
  const errors: string[] = [];

  if (!name || name.trim() === '') {
    errors.push('Full name is required');
    return { valid: false, errors };
  }

  if (name.length < 2) {
    errors.push('Full name must be at least 2 characters');
  }

  if (name.length > 100) {
    errors.push('Full name is too long (max 100 characters)');
  }

  // Check for valid characters (letters, spaces, hyphens, apostrophes)
  if (!/^[a-zA-Z\s\-']+$/.test(name)) {
    errors.push('Full name can only contain letters, spaces, hyphens, and apostrophes');
  }

  // Check for multiple consecutive spaces
  if (/\s{2,}/.test(name)) {
    errors.push('Full name should not contain multiple consecutive spaces');
  }

  return { valid: errors.length === 0, errors };
}

// National ID validation
export function validateNationalId(nationalId: string): ValidationResult {
  const errors: string[] = [];

  if (!nationalId || nationalId.trim() === '') {
    errors.push('National ID is required');
    return { valid: false, errors };
  }

  const cleanId = nationalId.replace(/\s+/g, '').toUpperCase();

  // Malawi national ID format: typically 8 alphanumeric characters
  if (!/^[A-Z0-9]{8}$/.test(cleanId)) {
    errors.push('Invalid National ID format. Should be 8 alphanumeric characters');
  }

  return { valid: errors.length === 0, errors };
}

// Amount validation
export function validateAmount(amount: any, minAmount: number = 0, maxAmount: number = 10000000): ValidationResult {
  const errors: string[] = [];

  if (amount === null || amount === undefined || amount === '') {
    errors.push('Amount is required');
    return { valid: false, errors };
  }

  const numAmount = parseFloat(amount);

  if (isNaN(numAmount)) {
    errors.push('Amount must be a valid number');
    return { valid: false, errors };
  }

  if (numAmount < minAmount) {
    errors.push(`Amount must be at least MWK ${minAmount.toLocaleString()}`);
  }

  if (numAmount > maxAmount) {
    errors.push(`Amount cannot exceed MWK ${maxAmount.toLocaleString()}`);
  }

  if (numAmount !== Math.floor(numAmount * 100) / 100) {
    errors.push('Amount can only have up to 2 decimal places');
  }

  return { valid: errors.length === 0, errors };
}

// Date of Birth validation
export function validateDateOfBirth(dateString: string): ValidationResult {
  const errors: string[] = [];

  if (!dateString || dateString.trim() === '') {
    errors.push('Date of birth is required');
    return { valid: false, errors };
  }

  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    errors.push('Invalid date format');
    return { valid: false, errors };
  }

  const today = new Date();
  const age = today.getFullYear() - date.getFullYear();
  const monthDiff = today.getMonth() - date.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < date.getDate())) {
    return { valid: false, errors: ['Age must be at least 18 years old'] };
  }

  if (age < 18) {
    errors.push('You must be at least 18 years old');
  }

  if (age > 120) {
    errors.push('Please enter a valid date of birth');
  }

  return { valid: errors.length === 0, errors };
}

// Address validation
export function validateAddress(address: string): ValidationResult {
  const errors: string[] = [];

  if (!address || address.trim() === '') {
    errors.push('Address is required');
    return { valid: false, errors };
  }

  if (address.length < 5) {
    errors.push('Address must be at least 5 characters');
  }

  if (address.length > 200) {
    errors.push('Address is too long (max 200 characters)');
  }

  return { valid: errors.length === 0, errors };
}

// Gender validation
export function validateGender(gender: string): ValidationResult {
  const validGenders = ['male', 'female', 'other'];
  const errors: string[] = [];

  if (!gender || gender.trim() === '') {
    errors.push('Gender is required');
    return { valid: false, errors };
  }

  if (!validGenders.includes(gender.toLowerCase())) {
    errors.push('Please select a valid gender');
  }

  return { valid: errors.length === 0, errors };
}

// District validation (Malawi districts)
export function validateDistrict(district: string): ValidationResult {
  const malawiDistricts = [
    'Lilongwe', 'Blantyre', 'Mzuzu', 'Kasungu', 'Nkhata Bay', 'Ntchisi',
    'Dedza', 'Dowa', 'Salima', 'Machinga', 'Mangochi', 'Chiradzulu',
    'Mulanje', 'Phalombe', 'Thyolo', 'Chikwawa', 'Nsanje', 'Zomba',
    'Balaka', 'Neno', 'Mchinji', 'Likoma', 'Chitipa', 'Karonga',
    'Rumphi', 'Mzimba'
  ];

  const errors: string[] = [];

  if (!district || district.trim() === '') {
    errors.push('District is required');
    return { valid: false, errors };
  }

  if (!malawiDistricts.some(d => d.toLowerCase() === district.toLowerCase())) {
    errors.push('Please select a valid Malawi district');
  }

  return { valid: errors.length === 0, errors };
}

// Loan amount validation with limits
export function validateLoanAmount(amount: any, trustScore: number): ValidationResult {
  // Loan limits based on trust score
  const limits: { [key: string]: { min: number; max: number } } = {
    bronze: { min: 10000, max: 100000 },
    silver: { min: 50000, max: 500000 },
    gold: { min: 100000, max: 1000000 },
    platinum: { min: 200000, max: 5000000 },
  };

  const errors: string[] = [];
  const amountValidation = validateAmount(amount, 1, 10000000);

  if (!amountValidation.valid) {
    return amountValidation;
  }

  const numAmount = parseFloat(amount);
  const trustTier = getTrustTier(trustScore);
  const limit = limits[trustTier];

  if (numAmount < limit.min) {
    errors.push(`Minimum loan amount for your trust tier is MWK ${limit.min.toLocaleString()}`);
  }

  if (numAmount > limit.max) {
    errors.push(`Maximum loan amount for your trust tier is MWK ${limit.max.toLocaleString()}`);
  }

  return { valid: errors.length === 0, errors };
}

// Helper function to get trust tier
function getTrustTier(score: number): string {
  if (score >= 750) return 'platinum';
  if (score >= 550) return 'gold';
  if (score >= 350) return 'silver';
  return 'bronze';
}

// Compound validation - validate entire form
export interface RegistrationFormData {
  email: string;
  password: string;
  confirmPassword: string;
  fullName: string;
  phone: string;
  nationalId?: string;
  dateOfBirth?: string;
  gender?: string;
  district?: string;
  address?: string;
}

export function validateRegistrationForm(data: RegistrationFormData): ValidationResult {
  const errors: string[] = [];

  // Email validation
  const emailValidation = validateEmail(data.email);
  errors.push(...emailValidation.errors);

  // Password validation
  const passwordValidation = validatePassword(data.password);
  errors.push(...passwordValidation.errors);

  // Confirm password match
  if (data.password !== data.confirmPassword) {
    errors.push('Passwords do not match');
  }

  // Full name validation
  const nameValidation = validateFullName(data.fullName);
  errors.push(...nameValidation.errors);

  // Phone validation
  const phoneValidation = validatePhoneNumber(data.phone);
  errors.push(...phoneValidation.errors);

  // Optional fields if provided
  if (data.nationalId) {
    const idValidation = validateNationalId(data.nationalId);
    errors.push(...idValidation.errors);
  }

  if (data.dateOfBirth) {
    const dobValidation = validateDateOfBirth(data.dateOfBirth);
    errors.push(...dobValidation.errors);
  }

  if (data.gender) {
    const genderValidation = validateGender(data.gender);
    errors.push(...genderValidation.errors);
  }

  if (data.district) {
    const districtValidation = validateDistrict(data.district);
    errors.push(...districtValidation.errors);
  }

  if (data.address) {
    const addressValidation = validateAddress(data.address);
    errors.push(...addressValidation.errors);
  }

  return { valid: errors.length === 0, errors };
}

// PIN validation
export function validatePIN(pin: string): ValidationResult {
  const errors: string[] = [];

  if (!pin || pin.trim() === '') {
    errors.push('PIN is required');
    return { valid: false, errors };
  }

  if (!/^\d{4,6}$/.test(pin)) {
    errors.push('PIN must be 4-6 digits');
  }

  return { valid: errors.length === 0, errors };
}

// Sanitize input - remove potential XSS
export function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .trim();
}

// Sanitize email
export function sanitizeEmail(email: string): string {
  return email.toLowerCase().trim();
}

// Format phone number to standard format
export function formatPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10 && cleaned.startsWith('0')) {
    return cleaned;
  }
  if (cleaned.length === 12 && cleaned.startsWith('265')) {
    return '0' + cleaned.slice(3);
  }
  return cleaned;
}
