import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// Test password hashing
const password = 'password123';
console.log('Testing password:', password);

// Generate new hash
const hash = await bcrypt.hash(password, 10);
console.log('New hash:', hash);

// Verify with new hash
const valid1 = await bcrypt.compare(password, hash);
console.log('Verify new hash:', valid1);

// Old hash from code
const oldHash = '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi';
const valid2 = await bcrypt.compare(password, oldHash);
console.log('Verify old hash:', valid2);
