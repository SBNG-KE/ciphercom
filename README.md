CipherCom

CipherCom is a client-side encrypted messaging system built with Next.js, Web Crypto, and AES/RSA cryptography.

The application demonstrates how to implement secure communication with end-to-end encryption, where messages are encrypted on the client before being transmitted to the server.

The server never has access to plaintext messages.

Security Model

CipherCom follows a hybrid encryption architecture, combining:

AES-256 for message encryption

RSA-4096 for secure key exchange

This approach is widely used in secure systems such as:

Signal

WhatsApp

ProtonMail

Architecture Overview
User A                     Server                     User B
  │                          │                          │
  │  AES Encrypt Message     │                          │
  ├─────────────────────────►│                          │
  │                          │ Store ciphertext         │
  │                          ├─────────────────────────►│
  │                          │                          │
  │                          │                  AES Decrypt
  │                          │                          │
  ▼                          ▼                          ▼
Encrypted Message        Database                  Plaintext

Key principle:

Encryption and decryption happen only on the client.

Cryptography Design

CipherCom uses hybrid cryptography.

AES Message Encryption

Messages are encrypted using AES-256.

Current configuration:

Mode: AES-CBC
Key Size: 256-bit
Padding: PKCS7
IV Size: 128-bit

Encryption process:

plaintext → AES encryption → ciphertext

Stored message structure:

{
  "ciphertext": "...",
  "iv": "...",
  "sender_id": "...",
  "recipient_id": "...",
  "created_at": "..."
}
RSA Key Exchange

AES keys can be securely shared using RSA-OAEP with SHA-256.

Configuration:

Algorithm: RSA-OAEP
Key size: 4096 bits
Hash: SHA-256

Process:

Sender generates AES key

AES key is encrypted with recipient's RSA public key

Recipient decrypts AES key with their private key

Messages are decrypted locally

End-to-End Encryption

CipherCom implements client-side encryption.

The server only stores encrypted data.

Plaintext Message
        │
        ▼
AES Encryption (Client)
        │
        ▼
Ciphertext Stored On Server
        │
        ▼
AES Decryption (Recipient Client)
        │
        ▼
Plaintext

This means:

the server cannot read messages

message privacy is preserved

encryption keys remain on user devices

Application Features
Secure Messaging

Users can send encrypted messages to other users.

Messages are encrypted using AES before being sent.

Login and Registration

Users can create accounts and authenticate.

Authentication is handled through API endpoints:

POST /api/register
POST /api/login

Upon successful login, user data is stored locally:

localStorage["ciphercom_user"]
Encrypted Inbox

Users can retrieve messages from:

POST /api/inbox

Messages are decrypted locally using the AES key.

Key Sharing

CipherCom supports secure key exchange.

Shared AES keys are stored encrypted with RSA.

Workflow:

AES Key
   │
RSA Encrypt (Recipient Public Key)
   │
Stored On Server
   │
Recipient Downloads Key
   │
RSA Decrypt (Recipient Private Key)
Client Cryptography

All cryptographic operations happen in the browser.

Libraries used:

Web Crypto API

CryptoJS

Functions include:

AES Encryption
encryptMessage(plaintext, aesKey)

Returns:

ciphertext
iv
AES Decryption
decryptMessage(ciphertext, iv, aesKey)

Returns decrypted plaintext.

AES Key Generation
generateAESKey()

Generates a random 256-bit key encoded in Base64.

RSA Key Pair Generation
generateIdentityKeyPair()

Creates:

RSA Public Key
RSA Private Key
Client Key Storage

Private keys are stored locally in browser storage.

localStorage["ciphercom_private_key"]

AES keys are stored locally as:

localStorage["ciphercom_aes_key"]

This ensures:

private keys never leave the client

encryption remains end-to-end

Dashboard

The CipherCom dashboard provides:

encrypted message viewer

message sending interface

inbox refresh

key sharing support

Messages appear in a chat-style interface.

Example message display:

You
Hello world
12:30 PM
Technology Stack

Frontend:

Next.js

React

TypeScript

TailwindCSS

Cryptography:

Web Crypto API

CryptoJS

RSA-OAEP

AES-256

Storage:

API endpoints for message persistence

browser local storage for private keys

Project Structure
ciphercom
│
├── app
│   ├── page.tsx
│   └── dashboard
│
├── lib
│   ├── aes.ts
│   └── rsa.ts
│
├── api
│   ├── login
│   ├── register
│   ├── send
│   ├── inbox
│   └── get-keys
│
└── README.md
Running the Project

Requirements:

Node.js 18+

Next.js

Install dependencies:

npm install

Run development server:

npm run dev

Application runs at:

http://localhost:3000
Security Notes

CipherCom is a demonstration implementation of client-side encryption.

For production-grade secure messaging systems, additional protections are recommended:

authenticated encryption (AES-GCM)

forward secrecy

key rotation

device verification

message authentication signatures

secure key storage (hardware keystores)

Future Improvements

Potential improvements include:

perfect forward secrecy

double-ratchet protocol

device trust verification

encrypted group messaging

offline message queues

secure key backup
