import { db } from './db/connection';
import { users } from './db/schema';
import { eq } from 'drizzle-orm';
import { hashPassword } from './shared/utils/password';

async function seed() {
  const existingAdmin = db.select().from(users).where(eq(users.email, 'admin@example.com')).get();

  if (existingAdmin) {
    const passwordHash = await hashPassword('admin123');
    db.update(users)
      .set({ role: 'admin', passwordHash, updatedAt: new Date().toISOString() })
      .where(eq(users.email, 'admin@example.com'))
      .run();
    console.log('Admin user updated with admin role');
  } else {
    const passwordHash = await hashPassword('admin123');
    db.insert(users)
      .values({
        fullName: 'Admin User',
        birthDate: '1985-05-20',
        email: 'admin@example.com',
        passwordHash,
        role: 'admin',
      })
      .run();
    console.log('Admin user created');
  }
}

seed().catch(console.error);
