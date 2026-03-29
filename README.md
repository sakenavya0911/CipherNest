# CryptoPlayground

A full-stack single-page web application inspired by the clean, developer-focused UI of coding platforms (like CodeChef). It allows users to encrypt, hash, and decrypt text using various algorithms, all in an interactive, responsive environment.

## Features Included

- **Frontend**: Clean HTML/CSS/JS interface in Dark mode. Built-in "Copy to Clipboard" and "Move to Input" helpers for quick chaining (e.g., Encrypt -> Move to Input -> Decrypt).
- **Backend API**: Python API built with Flask and PyCryptodome.
- **Algorithms Supported**:
  - *Hashing*: MD5, SHA-1, SHA-256, SHA-512
  - *Encoding*: Base64
  - *Symmetric Encryption*: AES-256-CBC, Vigenère Cipher, Caesar Cipher (custom shift)
  - *Asymmetric Encryption*: RSA (Basic Demo - automatically handles keypair generation and extraction for simple decryption)

## Getting Started

### Prerequisites
- [Python 3](https://www.python.org/) installed on your machine.
- Optional but recommended: A virtual environment.

### Installation

1. Navigate to the project directory:
   ```bash
   cd c:\Users\DELL\OneDrive\NAVYA\CryptoApp
   ```

2. Install backend dependencies (Flask, pycryptodome):
   ```bash
   python -m pip install -r requirements.txt
   ```

### Running the Application

1. Start the Flask server:
   ```bash
   python app.py
   ```

2. Open your web browser and navigate to:
   ```
   http://localhost:3000
   ```

You can now begin exploring the different encryption algorithms! Select an algorithm from the dropdown, choose your action (Encrypt/Decrypt), and provide necessary keys to see immediate results.
