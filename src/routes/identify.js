const express = require("express");
const prisma = require("../db");

const router = express.Router();

router.post("/identify", async (req, res) => {
  const { email, phoneNumber } = req.body;

  const matches = await prisma.contact.findMany({
    where: {
      deletedAt: null,
      OR: [
        email ? { email } : undefined,
        phoneNumber ? { phoneNumber } : undefined
      ].filter(Boolean)
    },
    orderBy: { createdAt: "asc" }
  });

  let primaryContact;

  if (matches.length === 0) {
    primaryContact = await prisma.contact.create({
      data: {
        email,
        phoneNumber,
        linkPrecedence: "primary"
      }
    });
  } else {
    primaryContact = matches[0];

    for (const contact of matches) {
      if (contact.id !== primaryContact.id && contact.linkPrecedence === "primary") {
        await prisma.contact.update({
          where: { id: contact.id },
          data: {
            linkPrecedence: "secondary",
            linkedId: primaryContact.id
          }
        });
      }
    }

    const hasNewInfo =
      (email && !matches.some(c => c.email === email)) ||
      (phoneNumber && !matches.some(c => c.phoneNumber === phoneNumber));

    if (hasNewInfo) {
      await prisma.contact.create({
        data: {
          email,
          phoneNumber,
          linkPrecedence: "secondary",
          linkedId: primaryContact.id
        }
      });
    }
  }

  const contacts = await prisma.contact.findMany({
    where: {
      OR: [{ id: primaryContact.id }, { linkedId: primaryContact.id }]
    },
    orderBy: { createdAt: "asc" }
  });

  res.json({
    contact: {
      primaryContactId: primaryContact.id,
      emails: [...new Set(contacts.map(c => c.email).filter(Boolean))],
      phoneNumbers: [...new Set(contacts.map(c => c.phoneNumber).filter(Boolean))],
      secondaryContactIds: contacts
        .filter(c => c.linkPrecedence === "secondary")
        .map(c => c.id)
    }
  });
});

module.exports = router;