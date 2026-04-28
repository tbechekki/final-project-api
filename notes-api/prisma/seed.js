import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  // Clean existing data
  await prisma.note.deleteMany();
  await prisma.folder.deleteMany();
  await prisma.user.deleteMany();

  const adminHash = await bcrypt.hash("Admin123!", 10);
  const userHash = await bcrypt.hash("User123!", 10);
  const user2Hash = await bcrypt.hash("User456!", 10);

  // Create admin
  const admin = await prisma.user.create({
    data: {
      username: "admin",
      email: "admin@example.com",
      password_hash: adminHash,
      role: "admin",
    },
  });

  // Create regular user 1
  const user1 = await prisma.user.create({
    data: {
      username: "alice",
      email: "alice@example.com",
      password_hash: userHash,
      role: "user",
    },
  });

  // Create regular user 2
  const user2 = await prisma.user.create({
    data: {
      username: "bob",
      email: "bob@example.com",
      password_hash: user2Hash,
      role: "user",
    },
  });

  // Create folders for alice
  const folder1 = await prisma.folder.create({
    data: { name: "Work", user_id: user1.id },
  });
  const folder2 = await prisma.folder.create({
    data: { name: "Personal", user_id: user1.id },
  });

  // Create folders for bob
  const folder3 = await prisma.folder.create({
    data: { name: "Study", user_id: user2.id },
  });

  // Create folder for admin
  const folder4 = await prisma.folder.create({
    data: { name: "Admin Notes", user_id: admin.id },
  });

  // Create notes for alice
  await prisma.note.createMany({
    data: [
      {
        title: "Meeting Notes",
        content: "Discuss Q4 roadmap with team",
        user_id: user1.id,
        folder_id: folder1.id,
      },
      {
        title: "Project Ideas",
        content: "New feature: dark mode",
        user_id: user1.id,
        folder_id: folder1.id,
      },
      {
        title: "Grocery List",
        content: "Milk, Eggs, Bread",
        user_id: user1.id,
        folder_id: folder2.id,
      },
    ],
  });

  // Create notes for bob
  await prisma.note.createMany({
    data: [
      {
        title: "Math Notes",
        content: "Chapter 3: Derivatives",
        user_id: user2.id,
        folder_id: folder3.id,
      },
      {
        title: "History Notes",
        content: "World War II timeline",
        user_id: user2.id,
        folder_id: folder3.id,
      },
    ],
  });

  // Create note for admin
  await prisma.note.create({
    data: {
      title: "System Config",
      content: "Deployment checklist",
      user_id: admin.id,
      folder_id: folder4.id,
    },
  });

  console.log("✅ Seed complete!");
  console.log("Seeded users:");
  console.log("  admin@example.com / Admin123! (role: admin)");
  console.log("  alice@example.com / User123!  (role: user)");
  console.log("  bob@example.com   / User456!  (role: user)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
