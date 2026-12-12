// Seeds demo users and ~80 realistic IT tickets. Run: npm run seed
// Wipes the users, tickets and counters collections first.
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('MONGODB_URI is not set. Copy .env.example to .env.local first.');
  process.exit(1);
}

// Small seeded random generator so every seed run gives the same data
let s = 20261212;
const rand = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
const pick = (a) => a[Math.floor(rand() * a.length)];
const HOUR = 3600_000;
const SLA = { Critical: [1, 4], High: [4, 24], Medium: [8, 72], Low: [24, 120] };

const PASSWORD = 'demo1234';
const people = [
  ['Sam Rivera', 'admin@deskflow.dev', 'admin', 'IT'],
  ['Alex Chen', 'alex@deskflow.dev', 'agent', 'IT Service Desk'],
  ['Priya Nair', 'priya@deskflow.dev', 'agent', 'IT Service Desk'],
  ['Daniel Okafor', 'daniel@deskflow.dev', 'agent', 'IT Infrastructure'],
  ['Jordan Smith', 'jordan@deskflow.dev', 'requester', 'Finance'],
  ['Taylor Brooks', 'taylor@deskflow.dev', 'requester', 'Site Operations'],
  ['Emily Wong', 'emily@deskflow.dev', 'requester', 'Human Resources'],
  ['Chris Martin', 'chris@deskflow.dev', 'requester', 'Project Management'],
  ['Aisha Khan', 'aisha@deskflow.dev', 'requester', 'Accounting'],
  ['Ryan Gill', 'ryan@deskflow.dev', 'requester', 'Estimating'],
];

// [title, description, category, priorities to pick from]
const issues = [
  ['VPN disconnects every few minutes', 'Working from the site trailer and the VPN drops every 5 to 10 minutes. I have to reconnect each time and lose my ERP session.', 'Network', ['High', 'Medium']],
  ['Outlook keeps asking for my password', 'Since this morning Outlook prompts for my password over and over. I enter it and it pops up again a few minutes later.', 'Email', ['Medium']],
  ['Locked out of my account', 'I entered the wrong password too many times and now Windows says my account is locked. I cannot sign in at all.', 'Access', ['High']],
  ['Need access to the Projects SharePoint site', 'I joined the project team this week and need edit access to the Projects SharePoint site and the Teams channel.', 'Access', ['Low', 'Medium']],
  ['ERP purchase order screen freezes', 'When I open a purchase order with more than 20 lines the ERP client freezes and shows Not Responding.', 'ERP', ['High', 'Medium']],
  ['ERP is down for the whole office', 'Nobody in the office can log in to the ERP. We get a connection timeout on the login screen. Payroll is due today.', 'ERP', ['Critical']],
  ['Printer on 2nd floor shows offline', 'The shared printer by the kitchen shows Offline for everyone on the floor. Restarted it, no change.', 'Hardware', ['Medium', 'Low']],
  ['New laptop setup for new hire', 'We have a new estimator starting Monday. Please set up a laptop with Office, the ERP client, and VPN.', 'Hardware', ['Medium', 'Low']],
  ['Teams calls have no audio', 'People can see me in Teams meetings but cannot hear me. Headset works on my phone.', 'Software', ['Medium']],
  ['Laptop will not turn on', 'My laptop does not power on at all, no lights. It was fine yesterday. I have a client presentation at 2pm.', 'Hardware', ['High', 'Critical']],
  ['Excel crashes when opening a large file', 'Excel closes without an error when I open the monthly cost report (about 40 MB).', 'Software', ['Medium', 'Low']],
  ['Request Adobe Acrobat Pro licence', 'I need to edit and sign PDFs for contracts. Can I get an Acrobat Pro licence?', 'Software', ['Low']],
  ['Wi-Fi is very slow in the boardroom', 'Wi-Fi in the main boardroom is very slow, video calls keep freezing. Other rooms seem fine.', 'Network', ['Medium']],
  ['MFA prompt not arriving on new phone', 'I got a new phone and the Authenticator app does not receive sign-in requests anymore.', 'Access', ['High', 'Medium']],
  ['Shared mailbox missing in Outlook', 'The accounts payable shared mailbox disappeared from my Outlook folder list.', 'Email', ['Medium', 'Low']],
  ['Phishing email received', 'Got an email that says it is from the CEO asking me to buy gift cards. I did not click anything. Reporting it.', 'Email', ['High']],
  ['Second monitor not detected', 'My docking station stopped detecting my second monitor after the Windows update.', 'Hardware', ['Low', 'Medium']],
  ['Intune says device is not compliant', 'Company Portal says my laptop is not compliant so I cannot open Outlook or Teams.', 'Software', ['High', 'Medium']],
  ['Cannot map the S: drive', 'The S: shared drive is missing after I restarted. Mapping it manually gives an access denied error.', 'Network', ['Medium']],
  ['ERP report shows wrong totals', 'The job cost report in the ERP shows totals that do not match the invoice register for November.', 'ERP', ['Medium', 'Low']],
  ['Phone not syncing company email', 'My iPhone stopped syncing company email two days ago. Calendar still works.', 'Email', ['Low', 'Medium']],
  ['Request access to Power BI dashboards', 'I need viewer access to the finance Power BI workspace for month-end reporting.', 'Access', ['Low']],
  ['Website contact form not sending', 'The contact form on our public website gives an error when customers submit it.', 'Other', ['High', 'Medium']],
  ['Badge reader at site gate not working', 'The badge reader at the north site gate is not reading cards. Security is letting people in manually.', 'Other', ['High']],
];

const replies = [
  'Thanks for reporting this. I am looking into it now.',
  'Can you restart your laptop and let me know if it happens again?',
  'I have pushed an update to your device. Please sign out and back in.',
  'I need a few more details: what time did this start, and do you see an error code?',
  'Fixed. The cause was an expired certificate on the server. Please confirm it works for you.',
  'I have reset it from our side. Try again now.',
];
const notes = [
  'Checked the logs in Entra ID, sign-ins are failing with error 50126.',
  'Escalated to infrastructure, looks like a switch port issue.',
  'Known issue after last patch Tuesday. Rolling back KB on affected devices.',
  'Waiting on vendor support case #48213.',
];
const userReplies = ['That worked, thank you!', 'Still happening this morning.', 'It is a bit better but still slow.', 'Here is a screenshot of the error.'];

async function main() {
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  for (const name of ['users', 'tickets', 'counters']) await db.collection(name).deleteMany({});

  const hash = await bcrypt.hash(PASSWORD, 10);
  const now = Date.now();
  const users = people.map(([name, email, role, department]) => ({
    _id: new mongoose.Types.ObjectId(),
    name, email, role, department, passwordHash: hash,
    createdAt: new Date(now - 60 * 24 * HOUR), updatedAt: new Date(now - 60 * 24 * HOUR),
  }));
  await db.collection('users').insertMany(users);
  await db.collection('users').createIndex({ email: 1 }, { unique: true });

  const agents = users.filter((u) => u.role === 'agent');
  const requesters = users.filter((u) => u.role === 'requester');
  const tickets = [];
  const COUNT = 84;

  for (let i = 0; i < COUNT; i++) {
    const [title, description, category, prios] = pick(issues);
    const priority = pick(prios);
    const [respH, resH] = SLA[priority];
    // Spread over the last 30 days, during work hours; newer tickets more likely
    const daysAgo = Math.floor(rand() ** 1.4 * 30);
    const created = new Date(now - daysAgo * 24 * HOUR);
    created.setHours(7 + Math.floor(rand() * 10), Math.floor(rand() * 60), 0, 0);
    if (created.getTime() > now) created.setTime(now - (1 + rand() * 5) * HOUR);
    if (i < 3) created.setTime(now - (0.4 + i * 1.3) * HOUR); // a few fresh, unassigned tickets
    const age = (now - created.getTime()) / HOUR;

    const requester = pick(requesters);
    const assignee = i >= 3 && (rand() < 0.9 || age > 8) ? pick(agents) : null;
    const t = {
      _id: new mongoose.Types.ObjectId(),
      number: 'INC' + String(1001 + i).padStart(7, '0'),
      title, description, category, priority,
      requester: requester._id,
      assignee: assignee?._id ?? null,
      comments: [],
      history: [{ actor: requester._id, field: 'created', to: 'New', at: created }],
      responseDueAt: new Date(created.getTime() + respH * HOUR),
      resolveDueAt: new Date(created.getTime() + resH * HOUR),
      createdAt: created,
    };
    let clock = created.getTime();
    const add = (hours) => (clock = Math.min(clock + hours * HOUR, now - 60_000));

    if (assignee) {
      // ~90% first responses on time
      const late = rand() < 0.1;
      add(late ? respH * (1.2 + rand()) : respH * rand() * 0.8);
      t.firstResponseAt = new Date(clock);
      t.history.push({ actor: assignee._id, field: 'assignee', from: '', to: assignee.name, at: new Date(clock) });
      t.history.push({ actor: assignee._id, field: 'status', from: 'New', to: 'In Progress', at: new Date(clock) });
      t.comments.push({ _id: new mongoose.Types.ObjectId(), author: assignee._id, body: pick(replies.slice(0, 4)), internal: false, createdAt: new Date(clock), updatedAt: new Date(clock) });
      if (rand() < 0.4) {
        add(rand() * 3);
        t.comments.push({ _id: new mongoose.Types.ObjectId(), author: assignee._id, body: pick(notes), internal: true, createdAt: new Date(clock), updatedAt: new Date(clock) });
      }
      if (rand() < 0.35) {
        add(rand() * 4);
        t.comments.push({ _id: new mongoose.Types.ObjectId(), author: requester._id, body: pick(userReplies), internal: false, createdAt: new Date(clock), updatedAt: new Date(clock) });
      }
    }

    // Decide final state from age: older tickets are mostly done, ~85% within SLA
    const resolveAfter = resH * (rand() < 0.9 ? 0.2 + rand() * 0.75 : 1.05 + rand() * 0.4);
    if (assignee && age > resolveAfter && rand() < 0.97) {
      const at = Math.max(clock + 10 * 60_000, created.getTime() + resolveAfter * HOUR);
      clock = Math.min(at, now - 60_000);
      t.comments.push({ _id: new mongoose.Types.ObjectId(), author: assignee._id, body: replies[4 + Math.floor(rand() * 2)], internal: false, createdAt: new Date(clock), updatedAt: new Date(clock) });
      t.history.push({ actor: assignee._id, field: 'status', from: 'In Progress', to: 'Resolved', at: new Date(clock) });
      t.status = 'Resolved';
      t.resolvedAt = new Date(clock);
      if (age > resolveAfter + 24 && rand() < 0.75) {
        add(2 + rand() * 20);
        t.history.push({ actor: requester._id, field: 'status', from: 'Resolved', to: 'Closed', at: new Date(clock) });
        t.status = 'Closed';
        t.closedAt = new Date(clock);
      }
    } else if (assignee) {
      t.status = rand() < 0.2 ? 'On Hold' : 'In Progress';
      if (t.status === 'On Hold') t.history.push({ actor: assignee._id, field: 'status', from: 'In Progress', to: 'On Hold', at: new Date(clock) });
    } else {
      t.status = 'New';
    }
    t.updatedAt = new Date(Math.max(clock, created.getTime()));
    tickets.push(t);
  }

  await db.collection('tickets').insertMany(tickets);
  await db.collection('counters').insertOne({ _id: 'ticket', seq: COUNT });

  const open = tickets.filter((t) => ['New', 'In Progress', 'On Hold'].includes(t.status)).length;
  console.log(`Seeded ${users.length} users and ${tickets.length} tickets (${open} open).`);
  console.log(`Sign in with admin@deskflow.dev, alex@deskflow.dev or jordan@deskflow.dev, password ${PASSWORD}`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
