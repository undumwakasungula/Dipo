# DIPO MVP - Testing Guide

## Quick Start

### 1. Create Test Accounts

**Customer Account:**
- Email: customer@test.com
- Password: test123456
- Full Name: Test Customer
- Account Type: Customer

**Admin Account:**
- Email: admin@test.com
- Password: test123456
- Full Name: Admin User
- Account Type: Admin

**Loan Officer Account:**
- Email: officer@test.com
- Password: test123456
- Full Name: Loan Officer
- Account Type: Loan Officer

---

## Feature-by-Feature Testing

### Authentication Features

#### Sign Up
1. Go to `/auth/signup`
2. Fill in: Full Name, Email, Password, Account Type
3. Click "Create Account"
4. Verify auto-generated DIPO ID in profile
5. Expected: Redirected to login

#### Login
1. Go to `/auth/login`
2. Enter email and password
3. Click "Sign In"
4. Expected: Redirected to dashboard

#### Forgot Password
1. Go to `/auth/forgot-password`
2. Enter email address
3. Click "Send Reset Link"
4. Expected: Success message displayed
5. Note: Check Firebase console for email preview

#### Change Password (from Profile)
1. Login as customer
2. Go to Profile page
3. Click "Change Password"
4. Enter new password and confirm
5. Click "Update Password"
6. Expected: Success message and session maintained

#### Update Profile
1. Go to Profile page
2. Click "Edit Profile"
3. Update name, phone, etc.
4. Click "Save Changes"
5. Expected: Data persisted

---

### DIPO Identity Features

#### View DIPO ID & QR Code
1. Go to Profile page
2. Locate "DIPO Identity" section
3. View DIPO ID (format: DIPO-MW-XXXX-YYYY)
4. View generated QR code
5. Click "Copy DIPO ID" button
6. Paste in another app to verify
7. Click "Download QR Code" to save as image

---

### BioPay Features (Customer Only)

#### Register Biometric Device
1. Login as customer
2. Go to BioPay page from navigation
3. Click "Register Device"
4. Fill in device name (e.g., "My iPhone")
5. Select biometric type (Fingerprint, Face, or Iris)
6. Click "Register Device"
7. Expected: Device appears in list with status "Active"

#### Simulate Payment
1. From device list, click "Test Pay"
2. Wait ~1.5 seconds for simulation
3. Expected: Success message and transaction appears in history

#### View Transaction History
1. Scroll to "Recent BioPay Transactions"
2. See all test transactions
3. View amount, device used, and timestamp

#### Remove Device
1. Click trash icon next to device
2. Confirm removal
3. Expected: Device removed from list

---

### Organization Management (Admin Only)

#### Create Organization
1. Login as admin account
2. Go to "Organization" from navigation
3. Click "Create Organization"
4. Fill in form:
   - Organization Name: "Test Bank"
   - Type: "Microfinance Institution"
   - Registration Number: "ORG-2024-001"
   - Email: org@test.com
   - Phone: +265999999999
   - Address: "Main Street"
   - City: "Lilongwe"
   - District: "Lilongwe"
5. Click "Create Organization"
6. Expected: Org details displayed with 0 staff and 0 customers

#### Edit Organization
1. Click "Edit" button
2. Modify any field
3. Click "Save Organization"
4. Expected: Changes reflected immediately

---

### Staff Management (Admin Only)

#### Add Staff Member
1. Go to "Staff" from navigation
2. Click "Add Staff"
3. Fill in form:
   - Full Name: "John Officer"
   - Email: "john@staff.com"
   - Password: "test123456"
   - Role: "Loan Officer"
   - Job Title: "Senior Officer"
   - Department: "Lending"
4. Click "Add Staff"
5. Expected: Staff appears in table with "Active" status

#### Search Staff
1. In search box, type "John"
2. Expected: List filters to show matching staff

#### Suspend Staff
1. Click shield icon (suspend button)
2. Expected: Staff status changes to "Suspended"
3. Click again to "Activate"

#### Remove Staff
1. Click trash icon
2. Confirm removal
3. Expected: Staff member removed from list

#### Login as Staff
1. Logout current admin
2. Go to login
3. Use staff email (e.g., john@staff.com) and password
4. Expected: Logged in as Loan Officer with limited navigation

---

### Loan Officer Dashboard

#### View Applications
1. Login as loan officer (or staff with role)
2. Go to "Loan Officer" from navigation
3. Expected: Dashboard shows stats and application list

#### Apply Filters
1. Use status dropdown to filter:
   - All Status
   - Submitted
   - Under Review
   - Approved
   - Rejected
2. Expected: List updates to show only filtered applications

#### Mark Under Review
1. Find submitted application
2. Click "Mark as Under Review"
3. Expected: Status changes and appears under "Under Review" filter

#### Approve Application
1. Click on application in list
2. Application details appear on right
3. Review customer data (DIPO ID, KYC status, Trust Score)
4. Add review notes in text area
5. Click "Approve" button
6. Expected: Application status changes to "approved"
7. Details go read-only

#### Reject Application
1. Click on application
2. Add review notes
3. Add rejection reason in text area
4. Click "Reject" button
5. Expected: Application marked as rejected

---

### Notifications

#### Receive Notifications
1. Create a test notification via Firebase console or app trigger
2. Expected: Unread notification appears as red dot on bell icon

#### View Notifications
1. Click bell icon or "Notifications" in navigation
2. Page shows all notifications
3. Unread notifications have blue background

#### Mark as Read
1. Click checkmark icon on unread notification
2. Expected: Background changes to white

#### Mark All as Read
1. Click "Mark all as read"
2. Expected: All notifications marked as read

#### Filter Notifications
1. Click filter buttons (Info, Success, Warning, etc.)
2. Expected: List filters by type

#### Delete Notification
1. Click trash icon
2. Expected: Notification removed

---

### Cross-Feature Integration

#### Customer Journey
1. Customer signs up → DIPO ID auto-generated
2. Customer completes KYC verification
3. Customer views trust score
4. Customer applies for loan
5. Loan officer reviews and approves
6. Customer receives notification
7. Customer views loan in Loans page

#### Admin/Staff Setup
1. Admin logs in and creates organization
2. Admin adds multiple staff members
3. Admin logs out
4. Staff member logs in with assigned credentials
5. Staff views loan applications
6. Staff approves/rejects applications

---

## Common Test Data

### Test Email Addresses
- customer1@dipo.test
- customer2@dipo.test
- admin@dipo.test
- officer1@dipo.test
- officer2@dipo.test

### Test Loan Amounts
- Small: 50,000 MWK
- Medium: 500,000 MWK
- Large: 2,000,000 MWK

### Test Device Names
- My iPhone
- Work Phone
- Personal Device
- Office Tablet

---

## Expected Error Handling

### Invalid Inputs
- Empty required fields → "This field is required"
- Invalid email → "Invalid email format"
- Password too short → "Password must be at least 6 characters"
- Email already exists → "Email is already in use"

### Authorization Errors
- Customer accessing admin features → Redirected to dashboard
- Non-loan-officer accessing applications → Access denied
- Accessing other user's profile → Forbidden

### Network Errors
- Firebase connection lost → Error toast displayed
- Query timeout → Retry or error message

---

## Performance Testing

### Load Times
- Login page: < 2 seconds
- Dashboard: < 3 seconds
- Loan applications list: < 2 seconds
- Profile with QR: < 3 seconds

### Real-Time Updates
- New notification appears within 30 seconds
- Staff list updates immediately after add/remove
- Application status updates in real-time

---

## Browser Testing

### Tested Browsers
- Chrome/Chromium (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

### Responsive Breakpoints
- Mobile: < 640px (works)
- Tablet: 640px - 1024px (works)
- Desktop: > 1024px (works)

---

## Troubleshooting

### Issue: Firebase errors on signup
- **Solution**: Check Firebase project config in `/lib/firebase.ts`
- Ensure authentication is enabled in Firebase Console
- Check Firestore database is created

### Issue: Password reset emails not received
- **Solution**: Firebase needs email provider setup
- Check email verification in Firebase Console
- May need to request email domain

### Issue: Notifications not appearing
- **Solution**: Check Firestore collection exists: `notifications`
- Verify user ID matches in queries
- Check real-time listener is active

### Issue: Images not loading
- **Solution**: Check image paths in code
- Verify images exist in public folder
- Check CORS settings if using external URLs

---

## Next Steps After Testing

1. Review all console logs for errors
2. Test on multiple devices/browsers
3. Verify performance metrics
4. Test edge cases (empty states, error states)
5. Security audit of Firestore rules
6. Load testing with multiple concurrent users
7. Backup database before going to production

---

## Quick Command Reference

### Reset Test Data (if needed)
1. Delete all documents from `users` collection
2. Delete all documents from `organizations` collection
3. Delete all documents from `biopay_devices` collection
4. Delete all documents from `notifications` collection
5. Start fresh with new test accounts

### Test Account Credentials Template
```
Email: test+[ROLE]@dipo.test
Password: DIPOTest2024!
Role: [customer/loan_officer/admin]
```

---

Last Updated: 2024
Test Coverage: ~85% of Phase 1 features
