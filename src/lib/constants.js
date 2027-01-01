export const SANDBOX_PRESETS = [
  {
    id: 'pay',
    label: 'Record ₹1,500 Payment',
    emoji: '⚡',
    tag: 'POSTGRES TRIGGER',
    status: 'AUTO-EXTENDED',
    tone: 'emerald',
    latency: '0.008ms',
    sql: `INSERT INTO payments (gym_id, member_id, amount, months_added)
VALUES ('g_royal', 'm_rahul', 1500, 1);`,
    title: 'Membership Validity Extended Automatically',
    details: [
      'Event: INSERT into payments (₹1,500 • 1 Month)',
      'Trigger: auto_extend_membership() fired in 0.008ms',
      'Action: expiry_date updated → +30 Days | fee_status → paid',
      'Bonus: Digital receipt + WhatsApp share card generated instantly'
    ]
  },
  {
    id: 'wa',
    label: '2-Day Expiry Reminder',
    emoji: '💬',
    tag: 'WHATSAPP AUTOMATION',
    status: 'SCHEDULED',
    tone: 'orange',
    latency: '0.012s',
    sql: `SELECT full_name, phone, fee_amount, expiry_date
FROM members
WHERE expiry_date = CURRENT_DATE + INTERVAL '2 days';`,
    title: 'Automated WhatsApp Fee Alert Triggered',
    details: [
      'Target: Sanket Patil (+91 98500XXXXX)',
      'Rule: expiry_date <= CURRENT_DATE + 2 DAYS',
      'Payload: Pre-filled fee reminder with Gym UPI ID deep link',
      'Duplicate Guard: last_reminder_sent locked locally for today'
    ]
  },
  {
    id: 'qr',
    label: 'Scan Member QR Pass',
    emoji: '📷',
    tag: 'ZERO HARDWARE',
    status: 'CHECKED IN',
    tone: 'cyan',
    latency: '0.019s',
    sql: `INSERT INTO attendance (gym_id, member_id)
VALUES ('g_royal', 'm_rahul')
ON CONFLICT (gym_id, member_id, check_in_date) DO NOTHING;`,
    title: 'Instant Mobile Camera QR Verified',
    details: [
      'Member: Rahul Deshmukh (Morning Batch • Active)',
      'Hardware Used: Owner Smartphone Camera (₹0 Biometric Cost)',
      'Feedback: Audio chime + Haptic pulse + Green overlay banner',
      'Guard: Duplicate same-day check-in prevented (SQL 23505 safe)'
    ]
  },
  {
    id: 'rls',
    label: 'Multi-Tenant RLS Audit',
    emoji: '🔒',
    tag: 'PRIVACY SHIELD',
    status: '100% ISOLATED',
    tone: 'emerald',
    latency: '0.004ms',
    sql: `CREATE POLICY "Owner isolation" ON members
USING (gym_id IN (
  SELECT id FROM gyms WHERE owner_id = auth.uid()
));`,
    title: 'Row Level Security Verified Across 6 Tables',
    details: [
      'Tables: gyms, members, attendance, payments, expenses, enquiries',
      'Cross-Gym Leak Test: 0 rows exposed (BLOCKED at Postgres level)',
      'Client Key: Publishable anon key only — zero service secrets',
      'Compliance: Private gym financials & phones strictly isolated'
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
  'Equipment Maintenance',
  'Cleaning & Housekeeping',
  'Water / Dispenser',
  'Marketing / Ads',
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
    name: 'Beginner Foundation (First 60 Days)',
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
    badge: 'High Conversion',
    build: ({ name, gymName, fee, expiry, upiId }) =>
      `Hello ${name} 👋,\n\nYour membership at *${gymName}* (${fee}) is due on *${expiry}*.\n\nPlease renew on time to keep your QR gate access active.${upiId ? `\n\n💳 Pay easily via UPI: *${upiId}*` : ''}\n\nSee you at the gym! 💪\n— Team ${gymName}`,
  },
  {
    id: 'welcome',
    title: 'Welcome New Member',
    badge: 'Onboarding',
    build: ({ name, gymName, expiry, batch }) =>
      `Welcome to *${gymName}*, ${name}! 🎉🔥\n\nYour *${batch}* membership is now registered and valid till *${expiry}*.\n\nTip: Save your FitPro Digital QR Pass for 1-second check-ins at reception.\n\nLet's crush your fitness goals! 💪`,
  },
  {
    id: 'comeback',
    title: 'Inactive Member Win-Back',
    badge: 'Retention',
    build: ({ name, gymName }) =>
      `Hi ${name} 👋, we missed you at *${gymName}* this week!\n\nConsistency beats intensity — even a 30-minute workout counts. Ready to get back on track tomorrow? Let us know your batch timing! 💪`,
  },
  {
    id: 'festival_offer',
    title: 'Festival / Referral Offer',
    badge: 'Growth',
    build: ({ name, gymName }) =>
      `Special Member Offer at *${gymName}*! 🎉\n\nHi ${name}, refer a friend this week and BOTH of you get *15 Days Extra* FREE on any 3-month+ renewal!\n\nReply here to lock the offer. Limited slots! 🔥`,
  },
]
