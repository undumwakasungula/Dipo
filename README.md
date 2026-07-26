# DIPO

DIPO is a hackathon project building a secure money-lending and group-finance platform for village bankers and youth.

It uses AI-based credit scoring from business data such as daily sales, customer payments, savings consistency, stock purchases, business age, and transaction history.

The app aims to support loans without traditional collateral, integrate banks and mobile money services, protect user identity, and prevent fraud.

## Firebase setup

To publish the Firebase rules for this project, run:

```bash
firebase login
firebase use dipo-e30cd
firebase deploy --only firestore:rules,storage
```
