export const ENGINE_SPECS = [
  {
    id: 'pay',
    label: 'Auto-Extend Fee Trigger',
    tag: 'POSTGRES TRIGGER',
    status: 'AUTOMATIC',
    tone: 'lime',
    sql: `INSERT INTO payments (gym_id, member_id, amount, months_added)
VALUES (<your_gym_id>, <member_id>, <amount>, <plan_months>);`,
    title: 'Instant Membership Validity Extension',
    details: [
      'Every fee logged writes straight into Supabase payments table',
      'Database trigger extends expiry_date automatically by plan months',
      'Member fee_status flips to paid in the same atomic transaction',
      'Generates a printable PDF receipt + 1-tap WhatsApp share card'
    ]
  },
  {
    id: 'wa',
    label: 'Expiry Reminder Flow',
    tag: 'WHATSAPP READY',
    status: 'ONE-TAP',
    tone: 'volt',
    sql: `SELECT full_name, phone, fee_amount, expiry_date
FROM members
WHERE gym_id = <your_gym_id>
  AND expiry_date <= CURRENT_DATE + INTERVAL '5 days';`,
    title: 'Zero-Leakage Fee Follow-Up',
    details: [
      'Flags upcoming expiries and overdue athletes in the top bell badge',
      'Pre-fills member name, due amount, expiry date & your Gym UPI ID',
      'Tracks reminders sent today on-device to prevent duplicate pings',
      'Zero paid SMS credits or external WhatsApp BSP required'
    ]
  },
  {
    id: 'qr',
    label: 'Camera QR Gate Scan',
    tag: 'ZERO HARDWARE',
    status: 'INSTANT',
    tone: 'lime',
    sql: `INSERT INTO attendance (gym_id, member_id)
VALUES (<your_gym_id>, <scanned_member_id>)
ON CONFLICT DO NOTHING;`,
    title: 'Phone Camera Attendance Verification',
    details: [
      'Scans any member digital ID pass using your phone rear/front camera',
      'Flashes ACTIVE (Lime), EXPIRING (Orange), or EXPIRED (Red) instantly',
      'Plays audio feedback chimes + haptic pulse for busy reception desks',
      'Guards duplicate same-day check-ins cleanly via SQL unique constraint'
    ]
  },
  {
    id: 'rls',
    label: 'Tenant Isolation (RLS)',
    tag: 'ROW LEVEL SECURITY',
    status: 'LOCKED',
    tone: 'lime',
    sql: `CREATE POLICY "Owner isolation" ON members
USING (gym_id IN (
  SELECT id FROM gyms WHERE owner_id = auth.uid()
));`,
    title: 'Strict Private Gym Data Across 6 Tables',
    details: [
      'Protected tables: gyms, members, attendance, payments, expenses, enquiries',
      'Enforced directly inside PostgreSQL via Supabase auth.uid()',
      'Zero sample/mock records mixed into your production dashboard',
      'Client only uses publishable key — never exposes service secrets'
    ]
  }
]

export const BATCH_OPTIONS = [
  { value: 'morning', label: 'Morning Batch', short: 'Morning', time: '5:30 AM – 10:30 AM' },
  { value: 'evening', label: 'Evening Batch', short: 'Evening', time: '4:30 PM – 10:00 PM' },
  { value: 'both', label: 'All-Day / Both', short: 'Both', time: 'Flexible Timing' },
]

export const PLAN_OPTIONS = [
  { months: 1, label: '1 Month', suggestedFee: 1000 },
  { months: 3, label: '3 Months', suggestedFee: 2700 },
  { months: 6, label: '6 Months', suggestedFee: 5000 },
  { months: 12, label: '12 Months', suggestedFee: 9000 },
]

export const EXPENSE_SUGGESTIONS = [
  'Gym Rent',
  'Electricity Bill',
  'Trainer Salary',
  'Equipment Service',
  'Housekeeping',
  'Drinking Water',
  'Local Ads',
  'Wi-Fi & Music',
]

export const WORKOUT_DIET_TEMPLATES = [
  {
    id: 'muscle_veg',
    name: 'Lean Muscle Gain (Veg)',
    goal: 'Muscle Gain',
    dietType: 'Vegetarian',
    calories: '2,650 kcal',
    protein: '125g',
    workout: `Mon: Chest & Triceps (Flat Press 4×10, Incline DB 3×12, Cable Fly 3×15, Pushdown 3×12)
Tue: Back & Biceps (Lat Pulldown 4×10, Barbell Row 4×10, Seated Row 3×12, DB Curl 3×12)
Wed: Legs & Core (Squats 4×8, Leg Press 3×12, RDL 3×10, Calf Raises 4×15, Planks 3×60s)
Thu: Shoulders & Abs (Overhead Press 4×10, Lateral Raise 4×15, Face Pull 3×15, Leg Raise 3×15)
Fri: Upper Hypertrophy (Incline Press 3×10, Pull-ups 3×Max, Arnold Press 3×12, Hammer Curl 3×12)
Sat: Lower + Conditioning (Lunges 3×12, Hamstring Curl 3×12, 15 min Incline Walk)
Sun: Active Recovery & Stretching`,
    diet: `• 7:00 AM (Pre-Workout): 1 Banana + Black Coffee / 5 Soaked Almonds
• 9:00 AM (Breakfast): 60g Oats + 1 Scoop Whey (or Sattu) + 250ml Toned Milk + Chia
• 1:00 PM (Lunch): 2–3 Whole Wheat Roti + 150g Dal / Rajma + 100g Paneer Bhurji + Salad + Curd
• 5:00 PM (Evening Snack): 50g Roasted Chana / Sprouts Chaat + Green Tea
• 8:30 PM (Dinner): 100g Soya Chunks / Paneer + 1 Cup Rice or 2 Roti + Mixed Sabzi
• Hydration: 3.5–4L Water daily | Sleep: 7–8 Hours`,
  },
  {
    id: 'fatloss_desi',
    name: 'Desi Fat Loss Shred',
    goal: 'Fat Loss',
    dietType: 'Eggetarian / Non-Veg',
    calories: '1,750 kcal',
    protein: '115g',
    workout: `Mon: Full Body Circuit A + 20 min Brisk Walk (10,000 steps goal)
Tue: Upper Body Push/Pull + 15 min HIIT Intervals
Wed: Core Stability + Lower Body Strength + 20 min Cycling
Thu: Back, Shoulders & Arms + 15 min Incline Treadmill
Fri: Full Body Strength + Metcon Finisher (Kettlebell/Battle Rope)
Sat: 40 min Zone-2 Cardio (Outdoor walk/jog) + Mobility
Sun: Rest (Target 7,000 steps)`,
    diet: `• 6:30 AM: Warm Water + Lemon / Black Coffee (zero sugar)
• 8:30 AM (Breakfast): 3 Egg Whites + 1 Whole Egg Omelette OR 100g Besan Chilla + Mint Chutney
• 1:00 PM (Lunch): 120g Grilled Chicken / 100g Paneer + 1 Jowar/Wheat Roti + Big Cucumber Salad + Dal
• 4:30 PM (Snack): 1 Apple/Guava + 10 Almonds / Black Coffee
• 8:00 PM (Dinner): Stir-fry Chicken/Tofu/Soya + Sautéed Broccoli, Beans & Carrots (Low carb)
• Rules: Avoid sugary chai, fried snacks & late-night eating. 3.5L water daily.`,
  },
  {
    id: 'beginner_recomp',
    name: 'Beginner Foundation (60 Days)',
    goal: 'General Fitness & Recomp',
    dietType: 'Veg / Flexible',
    calories: '2,100 kcal',
    protein: '90g',
    workout: `Mon / Wed / Fri (Full Body Strength — 45 mins):
• Goblet Squat: 3×12
• Push-ups / Machine Chest Press: 3×10
• Seated Cable Row / Lat Pulldown: 3×12
• Dumbbell Shoulder Press: 3×10
• Plank Hold: 3×40 sec
Tue / Thu (Cardio & Mobility): 25 min Incline Walk + Hip/Shoulder Mobility
Sat / Sun: Light outdoor activity & Recovery`,
    diet: `• Morning: Warm water + 5 soaked almonds + 1 seasonal fruit
• Breakfast: 2 Boiled Eggs or Poha/Upma with peanuts + 1 glass Chaas/Curd
• Lunch: Ghar ka khana — 2 Roti + 1 Bowl Dal + Sabzi + Paneer/Chicken + Salad
• Evening: Roasted Makhana / Sprouts + Unsweetened Tea
• Dinner: Light meal (Khichdi + Curd OR 2 Roti + Paneer/Egg Curry) at least 2 hrs before sleep
• Tip: Prioritize form over heavy weight for the first 3 weeks!`,
  },
]

export const WHATSAPP_TEMPLATES = [
  {
    id: 'fee_reminder',
    title: 'Fee Expiry Reminder',
    badge: 'DUE ALERT',
    build: ({ name, gymName, fee, expiry, upiId }) =>
      `Hello ${name} 👋,\n\nYour membership at *${gymName}* (${fee}) is due on *${expiry}*.\n\nPlease renew on time to keep your QR gate access active.${upiId ? `\n\n💳 Pay easily via UPI: *${upiId}*` : ''}\n\nSee you on the gym floor! 💪\n— Team ${gymName}`,
  },
  {
    id: 'welcome',
    title: 'Welcome New Member',
    badge: 'ADMISSION',
    build: ({ name, gymName, expiry, batch }) =>
      `Welcome to *${gymName}*, ${name}! 🎉🔥\n\nYour *${batch}* membership is now active and valid till *${expiry}*.\n\nShow your FitPro Digital Gym ID QR Pass at reception for instant check-in.\n\nLet's get stronger! 💪`,
  },
  {
    id: 'comeback',
    title: 'Inactive Member Win-Back',
    badge: 'RETENTION',
    build: ({ name, gymName }) =>
      `Hi ${name} 👋, we missed you at *${gymName}* this week!\n\nConsistency builds champions — even a 30-minute session keeps the streak alive. Ready to hit the floor tomorrow? 💪`,
  },
  {
    id: 'festival_offer',
    title: 'Referral / Renewal Offer',
    badge: 'GROWTH',
    build: ({ name, gymName }) =>
      `Special Member Offer at *${gymName}*! 🔥\n\nHi ${name}, refer a training partner this week and both of you earn *15 Days Extra* on any 3-month+ plan!\n\nReply here to lock the slot. 💪`,
  },
]
