-- SQL script to create admin user
INSERT INTO users (email, password_hash, name, role, is_active, last_login) 
VALUES (
    'admin@example.com',
    '$2a$12$your-hashed-password-here', -- This will be replaced by the actual hash
    'Rayane El Fallou',
    'admin',
    true,
    NOW()
) ON CONFLICT (email) DO UPDATE SET
    password_hash = EXCLUDED.password_hash,
    name = EXCLUDED.name,
    role = EXCLUDED.role,
    is_active = EXCLUDED.is_active,
    last_login = EXCLUDED.last_login;