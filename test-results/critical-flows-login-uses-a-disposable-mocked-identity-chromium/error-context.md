# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: critical-flows.spec.js >> login uses a disposable mocked identity
- Location: e2e\critical-flows.spec.js:41:1

# Error details

```
Test timeout of 30000ms exceeded.
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - generic [ref=e5]:
    - generic [ref=e6]:
      - generic [ref=e9]:
        - heading "RIS" [level=2] [ref=e10]
        - generic [ref=e11]: RETAIL INFORMATION SYSTEM
      - generic [ref=e12]:
        - generic [ref=e13]: SMARTER RETAIL. SIMPLER BUSINESS.
        - heading "Your business, in better hands." [level=1] [ref=e14]: Your business,in better hands.
        - paragraph [ref=e15]: A simpler way to manage sales, track inventory, and understand your retail business.
        - generic [ref=e16]:
          - generic [ref=e17]:
            - generic [ref=e18]: ↗
            - generic [ref=e19]:
              - strong [ref=e20]: Faster sales
              - generic [ref=e21]: Keep every transaction moving.
          - generic [ref=e22]:
            - generic [ref=e23]: ▦
            - generic [ref=e24]:
              - strong [ref=e25]: Smarter inventory
              - generic [ref=e26]: Know what your shop has in stock.
          - generic [ref=e27]:
            - generic [ref=e28]: ◷
            - generic [ref=e29]:
              - strong [ref=e30]: Better visibility
              - generic [ref=e31]: Stay informed about your business.
      - generic [ref=e32]:
        - generic [ref=e33]: Built for everyday retail.
        - generic [ref=e34]: © 2026 RIS
    - generic [ref=e35]:
      - generic [ref=e36]:
        - generic [ref=e37]:
          - generic [ref=e38]: WELCOME BACK
          - heading "Sign in to your account" [level=2] [ref=e39]
          - paragraph [ref=e40]: Enter your credentials to access your retail workspace.
        - generic [ref=e41]:
          - generic [ref=e42]:
            - generic [ref=e43]: Username
            - textbox "Username" [required] [ref=e44]:
              - /placeholder: Enter your username
          - generic [ref=e45]:
            - generic [ref=e46]: Password
            - textbox "Password" [required] [ref=e47]:
              - /placeholder: Enter your password
          - button "Sign in to RIS →" [ref=e48] [cursor=pointer]:
            - generic [ref=e49]: Sign in to RIS
            - generic [ref=e50]: →
        - paragraph [ref=e51]:
          - text: Don't have a shop yet?
          - link "Create one" [ref=e52] [cursor=pointer]:
            - /url: /signup
        - generic [ref=e53]:
          - generic [ref=e54]: ✓
          - generic [ref=e55]: Your workspace is protected and secure.
      - generic [ref=e56]:
        - generic [ref=e57]: RIS Retail Information System
        - generic [ref=e58]: Simple. Reliable. Efficient.
  - dialog "Please read before continuing" [ref=e60]:
    - banner [ref=e61]:
      - generic [ref=e62]: Development preview
      - heading "Please read before continuing" [level=1] [ref=e63]
      - paragraph [ref=e64]: This site is not ready for live use. Review these terms before accessing the application.
    - generic [ref=e65]:
      - generic [ref=e66]:
        - generic [ref=e67]: "1"
        - generic [ref=e68]:
          - heading "Development preview only" [level=2] [ref=e69]
          - paragraph [ref=e70]: This application is still being built and is provided only for evaluation, demonstration, and development. It is not ready for production or for running a real business.
      - generic [ref=e71]:
        - generic [ref=e72]: "2"
        - generic [ref=e73]:
          - heading "Mock data and simulated actions" [level=2] [ref=e74]
          - paragraph [ref=e75]: Information shown here may be fictional, incomplete, inaccurate, or generated for testing. Sales, payments, stock changes, reports, receipts, staff records, and other actions may be simulated. A success message or receipt does not confirm that a real transaction, payment, delivery, or record exists.
      - generic [ref=e76]:
        - generic [ref=e77]: "3"
        - generic [ref=e78]:
          - heading "Do not enter real or sensitive information" [level=2] [ref=e79]
          - paragraph [ref=e80]: Use invented test details only. Do not enter real customer, employee, supplier, financial, payment-card, account, health, identity, or other confidential or sensitive information. Do not use this preview to collect or store information about real people.
      - generic [ref=e81]:
        - generic [ref=e82]: "4"
        - generic [ref=e83]:
          - heading "Data may change or disappear" [level=2] [ref=e84]
          - paragraph [ref=e85]: Test data may be reset, altered, duplicated, exposed to other testers, or removed at any time without notice. Do not rely on this application as a backup or as the authoritative record of any business activity.
      - generic [ref=e86]:
        - generic [ref=e87]: "5"
        - generic [ref=e88]:
          - heading "No operational or financial reliance" [level=2] [ref=e89]
          - paragraph [ref=e90]: Do not use this preview to make business, accounting, tax, inventory, staffing, or financial decisions. Do not use it to process real payments, fulfil real orders, or manage live operations.
      - generic [ref=e91]:
        - generic [ref=e92]: "6"
        - generic [ref=e93]:
          - heading "Availability and support" [level=2] [ref=e94]
          - paragraph [ref=e95]: Features may be unfinished, unavailable, or changed without notice. The preview is provided without a promise of uninterrupted access, support, accuracy, security, or fitness for a particular purpose.
      - generic [ref=e96]:
        - generic [ref=e97]: "7"
        - generic [ref=e98]:
          - heading "Responsible access" [level=2] [ref=e99]
          - paragraph [ref=e100]: Use the preview lawfully and only as intended for testing. Do not attempt to access another person’s account or data, disrupt the service, bypass access controls, or upload harmful code.
      - generic [ref=e101]:
        - generic [ref=e102]: "8"
        - generic [ref=e103]:
          - heading "Acceptance and updates" [level=2] [ref=e104]
          - paragraph [ref=e105]: By selecting “Accept and continue,” you confirm that you have read and agree to these development-preview terms. If you do not agree, do not proceed. These terms may be updated; a new version will ask you to accept again before continuing.
    - contentinfo [ref=e106]:
      - generic [ref=e107] [cursor=pointer]:
        - checkbox "I have read and agree to these development-preview terms." [active] [ref=e108]
        - generic [ref=e109]: I have read and agree to these development-preview terms.
      - button "Accept and continue" [disabled] [ref=e110]
      - paragraph [ref=e111]: Your acceptance is saved on this device. You will only be asked again if these terms change or browser storage is cleared. If you do not agree, close this page without proceeding.
```