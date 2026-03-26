# Testing the Application

This document provides instructions for testing all functionality of the Privacy-Preserving KYC System.

## Prerequisites for Testing

1. Ensure both servers are running:
   - Next.js application: http://localhost:9002
   - Genkit server: http://localhost:4000

2. Have sample identity documents ready (images or PDFs)

## Test Plan

### 1. Document Upload and Analysis

**Test Case 1.1: Valid Image Document**
- Upload a valid passport or ID image
- Expected: Document should be analyzed and marked as authentic if not tampered

**Test Case 1.2: Valid PDF Document**
- Upload a valid PDF identity document
- Expected: Document should be analyzed and marked as authentic if not tampered

**Test Case 1.3: Tampered Document**
- Upload an obviously edited/tampered document
- Expected: Document should be flagged as tampered with explanation

**Test Case 1.4: Invalid File Type**
- Try to upload a non-document file (e.g., .txt, .exe)
- Expected: Error message should appear

### 2. Attribute Selection

**Test Case 2.1: Select Single Attribute**
- Select one attribute (e.g., "Age is over 18")
- Expected: Attribute should be highlighted and ready for proof generation

**Test Case 2.2: Select Multiple Attributes**
- Select multiple attributes
- Expected: All selected attributes should be highlighted

**Test Case 2.3: Deselect Attributes**
- Select attributes, then deselect some
- Expected: Only selected attributes should remain highlighted

### 3. ZK-Proof Generation

**Test Case 3.1: Generate Proof**
- After selecting attributes, click "Generate Proof"
- Expected: Progress bar should show, then success message with actual proof

**Test Case 3.2: Proof Generation Without Attributes**
- Try to generate proof without selecting attributes
- Expected: Error message should appear

**Test Case 3.3: Proof Generation Failure Handling**
- Simulate a proof generation failure
- Expected: Error message should appear with details

### 4. Verification Process

**Test Case 4.1: Successful Verification**
- Select a verifier and submit proof
- Expected: Verification should complete with success result

**Test Case 4.2: Failed Verification**
- Select a verifier and submit proof
- Expected: Verification should complete with failure result

**Test Case 4.3: Change Verifier**
- Select different verifiers from the dropdown
- Expected: Different verifier should be selected with info displayed

**Test Case 4.4: Verification Without Proof**
- Try to verify without generating a proof
- Expected: Error message should appear

### 5. Wallet Connection

**Test Case 5.1: Connect Wallet**
- Click "Connect Wallet" button
- Expected: Wallet connection process should start and display address

**Test Case 5.2: Disconnect Wallet**
- After connecting, click "Disconnect"
- Expected: Wallet should disconnect and address should be removed

**Test Case 5.3: Wallet Connection Error Handling**
- Simulate a wallet connection failure
- Expected: Error message should appear with details

### 6. Verification History

**Test Case 6.1: New Verification Entry**
- Complete a verification process
- Expected: New entry should appear in history table

**Test Case 6.2: Multiple Verification Entries**
- Complete multiple verifications
- Expected: All entries should appear in chronological order

### 7. End-to-End Flow

**Test Case 7.1: Complete Verification Flow**
- Upload document → Select attributes → Generate proof → Verify → View history
- Expected: All steps should work seamlessly with real implementations

**Test Case 7.2: Start Over**
- After completing flow, click "Start New Verification"
- Expected: All steps should reset to initial state

## Automated Testing

To run automated tests:

```bash
npm run test
```

Note: Currently no automated tests are implemented. This would be added in a production environment.

## Manual Testing Checklist

- [ ] Document upload works for images
- [ ] Document upload works for PDFs
- [ ] Invalid file types are rejected
- [ ] Document analysis connects to Genkit/Gemini API
- [ ] Attribute selection works correctly
- [ ] **ZK-Proof generation works with real implementation**
- [ ] **Verification process works with real blockchain integration**
- [ ] **Wallet connection works with real providers**
- [ ] Verification history updates correctly
- [ ] Full end-to-end flow works
- [ ] "Start Over" functionality works

## Troubleshooting Common Issues

### Issue: Document Analysis Fails
**Solution**: 
1. Check that GEMINI_API_KEY is set correctly in .env.local
2. Verify internet connection
3. Check Genkit server is running

### Issue: Genkit Server Not Starting
**Solution**:
1. Ensure GENKIT_CLI_CONSENT=true is set
2. Check that API key is valid
3. Restart both servers

### Issue: Application Not Loading
**Solution**:
1. Check that Next.js server is running on port 9002
2. Verify no port conflicts
3. Check browser console for errors

### Issue: Proof Generation Fails
**Solution**:
1. Check that document data is properly captured
2. Verify selected attributes are valid
3. Check browser console for errors

### Issue: Verification Fails
**Solution**:
1. Check that proof is generated before verification
2. Verify selected verifier is valid
3. Check network connection

### Issue: Wallet Connection Fails
**Solution**:
1. Check that wallet provider is installed
2. Verify browser wallet extension is enabled
3. Check console for errors

## Performance Testing

- Page load time should be under 3 seconds
- Document analysis should complete within 10 seconds
- Proof generation should complete within 5 seconds
- Verification process should complete within 5 seconds
- Wallet connection should complete within 3 seconds

## Security Testing

- File uploads should be sanitized
- No sensitive data should be logged
- API keys should not be exposed to client
- All processing should happen securely
- Wallet connections should use secure protocols

## Browser Compatibility

Test in:
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Mobile Responsiveness

- Application should work on mobile devices
- All components should be responsive
- Touch interactions should work properly