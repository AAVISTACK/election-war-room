/**
 * Seed Script: Haryana Election Data (INLD War Room)
 * Populates DB with realistic 2024 Haryana Assembly election data
 * Run: pnpm --filter @workspace/scripts run seed-haryana
 */

import { db } from "@workspace/db";
import {
  constituenciesTable,
  candidatesTable,
  partyHistoryTable,
  sentimentLogTable,
} from "@workspace/db/schema";
import { sql } from "drizzle-orm";

// ─── HARYANA CONSTITUENCIES (All 90 Assembly Seats) ─────────────────────────

const HARYANA_CONSTITUENCIES = [
  // Ambala District
  { name: "Ambala Cantonment", district: "Ambala", region: "urban" },
  { name: "Ambala City", district: "Ambala", region: "urban" },
  { name: "Naraingarh", district: "Ambala", region: "rural" },
  { name: "Mulana", district: "Ambala", region: "rural" },
  { name: "Sadhaura", district: "Ambala", region: "rural" },
  // Panchkula District
  { name: "Panchkula", district: "Panchkula", region: "urban" },
  { name: "Kalka", district: "Panchkula", region: "semi-urban" },
  // Yamunanagar District
  { name: "Jagadhri", district: "Yamunanagar", region: "urban" },
  { name: "Yamunanagar", district: "Yamunanagar", region: "urban" },
  { name: "Radaur", district: "Yamunanagar", region: "rural" },
  // Kurukshetra District
  { name: "Kurukshetra", district: "Kurukshetra", region: "urban" },
  { name: "Ladwa", district: "Kurukshetra", region: "rural" },
  { name: "Shahabad", district: "Kurukshetra", region: "rural" },
  { name: "Thanesar", district: "Kurukshetra", region: "semi-urban" },
  // Karnal District
  { name: "Karnal", district: "Karnal", region: "urban" },
  { name: "Gharaunda", district: "Karnal", region: "rural" },
  { name: "Assandh", district: "Karnal", region: "rural" },
  { name: "Nilokheri", district: "Karnal", region: "rural" },
  // Panipat District
  { name: "Panipat City", district: "Panipat", region: "urban" },
  { name: "Panipat Rural", district: "Panipat", region: "rural" },
  { name: "Israna", district: "Panipat", region: "rural" },
  { name: "Samalkha", district: "Panipat", region: "semi-urban" },
  // Sonipat District
  { name: "Sonipat", district: "Sonipat", region: "urban" },
  { name: "Rai", district: "Sonipat", region: "rural" },
  { name: "Ganaur", district: "Sonipat", region: "rural" },
  { name: "Kharkhoda", district: "Sonipat", region: "rural" },
  { name: "Gohana", district: "Sonipat", region: "semi-urban" },
  // Rohtak District
  { name: "Rohtak", district: "Rohtak", region: "urban" },
  { name: "Kalanaur", district: "Rohtak", region: "rural" },
  { name: "Beri", district: "Rohtak", region: "rural" },
  { name: "Meham", district: "Rohtak", region: "rural" },
  // Jhajjar District
  { name: "Bahadurgarh", district: "Jhajjar", region: "urban" },
  { name: "Jhajjar", district: "Jhajjar", region: "semi-urban" },
  { name: "Badli", district: "Jhajjar", region: "rural" },
  { name: "Machhrauli", district: "Jhajjar", region: "rural" },
  // Mahendragarh District
  { name: "Mahendragarh", district: "Mahendragarh", region: "rural" },
  { name: "Narnaul", district: "Mahendragarh", region: "semi-urban" },
  { name: "Ateli", district: "Mahendragarh", region: "rural" },
  // Rewari District
  { name: "Rewari", district: "Rewari", region: "urban" },
  { name: "Bawal", district: "Rewari", region: "semi-urban" },
  { name: "Kosli", district: "Rewari", region: "rural" },
  // Gurugram District
  { name: "Gurugram", district: "Gurugram", region: "urban" },
  { name: "Badshahpur", district: "Gurugram", region: "urban" },
  { name: "Sohna", district: "Gurugram", region: "semi-urban" },
  { name: "Pataudi", district: "Gurugram", region: "rural" },
  { name: "Nuh", district: "Nuh", region: "rural" },
  // Faridabad District
  { name: "Faridabad", district: "Faridabad", region: "urban" },
  { name: "Faridabad NIT", district: "Faridabad", region: "urban" },
  { name: "Tigaon", district: "Faridabad", region: "urban" },
  { name: "Palwal", district: "Palwal", region: "semi-urban" },
  // Hisar District
  { name: "Hisar", district: "Hisar", region: "urban" },
  { name: "Adampur", district: "Hisar", region: "rural" },
  { name: "Nalwa", district: "Hisar", region: "rural" },
  { name: "Uklana", district: "Hisar", region: "rural" },
  { name: "Narwana", district: "Jind", region: "semi-urban" },
  // Jind District
  { name: "Jind", district: "Jind", region: "urban" },
  { name: "Julana", district: "Jind", region: "rural" },
  { name: "Safidon", district: "Jind", region: "rural" },
  // Kaithal District
  { name: "Kaithal", district: "Kaithal", region: "urban" },
  { name: "Kalayat", district: "Kaithal", region: "rural" },
  { name: "Pundri", district: "Kaithal", region: "rural" },
  // Fatehabad District
  { name: "Fatehabad", district: "Fatehabad", region: "semi-urban" },
  { name: "Tohana", district: "Fatehabad", region: "rural" },
  { name: "Ratia", district: "Fatehabad", region: "rural" },
  // Sirsa District
  { name: "Sirsa", district: "Sirsa", region: "urban" },
  { name: "Ellenabad", district: "Sirsa", region: "rural" },
  { name: "Dabwali", district: "Sirsa", region: "rural" },
  { name: "Rania", district: "Sirsa", region: "rural" },
  // Bhiwani District
  { name: "Bhiwani", district: "Bhiwani", region: "urban" },
  { name: "Tosham", district: "Bhiwani", region: "rural" },
  { name: "Badhra", district: "Bhiwani", region: "rural" },
  // Charkhi Dadri
  { name: "Charkhi Dadri", district: "Charkhi Dadri", region: "semi-urban" },
  // Nuh District
  { name: "Ferozepur Jhirka", district: "Nuh", region: "rural" },
  { name: "Punhana", district: "Nuh", region: "rural" },
  // Palwal District
  { name: "Hodal", district: "Palwal", region: "rural" },
  { name: "Hathin", district: "Palwal", region: "rural" },
  // Additional seats
  { name: "Pehowa", district: "Kurukshetra", region: "rural" },
  { name: "Gurgaon", district: "Gurugram", region: "urban" },
  { name: "Hansi", district: "Hisar", region: "semi-urban" },
  { name: "Baroda", district: "Sonipat", region: "rural" },
  { name: "Indri", district: "Karnal", region: "rural" },
  { name: "Loharu", district: "Bhiwani", region: "rural" },
  { name: "Pinjore", district: "Panchkula", region: "semi-urban" },
  { name: "Siwani", district: "Bhiwani", region: "rural" },
  { name: "Ballabhgarh", district: "Faridabad", region: "urban" },
  { name: "Prithla", district: "Palwal", region: "rural" },
  { name: "Ferozpur Jhirka", district: "Nuh", region: "rural" },
  { name: "Tauru", district: "Nuh", region: "rural" },
];

// ─── INLD CANDIDATE PROFILES ─────────────────────────────────────────────────

const INLD_CANDIDATES = [
  "Abhay Singh Chautala", "Arjun Singh Chautala", "Ranjit Chautala",
  "Naina Singh Chautala", "Prem Singh Balmiki", "Dharambir Garg",
  "Subhash Barala", "Ram Kumar Kashyap", "Rajdeep Fogat",
  "Sushil Gupta", "Yogesh Anand", "Baldev Singh Bhandra",
  "Roshan Lal Gaur", "Rajesh Malik", "Surender Panwar",
  "Jarnail Singh", "Bimla Chaudhary", "Kamal Gupta",
  "Hemant Sehgal", "Vinod Bhayana", "Ajay Singh Yadav",
  "Pawan Kumar", "Darshan Nain", "Rajvir Dabas",
  "Satbir Singh Kadyan", "Yashveer Singh", "Rohtas Singh",
  "Dharambir Saharan", "Isham Singh Sindhu", "Sanjeev Khatri",
];

const BJP_CANDIDATES = [
  "Manohar Lal Khattar", "Nayab Singh Saini", "O.P. Dhankar",
  "Ram Bilas Sharma", "Anil Vij", "Vipul Goyal",
  "Sandeep Singh", "Sanjay Bhatia", "Arvind Kumar Sharma",
  "Renuka Bishnoi", "Ranjit Singh", "Jai Parkash Dalal",
  "Banwari Lal", "Gian Chand Gupta", "Surender Panwar",
  "Krishan Kumar Bedi", "Pawan Saini", "Vedpal Tanwar",
  "Devender Chaudhary", "Kamal Rangi", "Sanjay Singh",
  "Praveen Kumar", "Ramesh Thakur", "Ashok Arora",
  "Savitri Jindal", "Kiran Choudhry", "Virender Rana",
  "Rambir Singh Mandola", "Mahipal Dhanda", "Kuldeep Malik",
];

const INC_CANDIDATES = [
  "Bhupinder Singh Hooda", "Kumari Selja", "Randeep Surjewala",
  "Deepender Hooda", "Kiran Choudhry", "Vijay Pratap Singh",
  "Ashok Tanwar", "Geeta Bhukkal", "Haroon Yusuf",
  "Varun Chaudhary", "B.B. Batra", "Rao Dan Singh",
  "Anand Singh Dangi", "Shamsher Singh Gogi", "Prem Lata",
  "Pradeep Chaudhary", "Mohit Grover", "Chiranjeev Rao",
  "Rajesh Joon", "Hawa Singh Sahal", "Bharat Bhushan Batra",
  "Sanjay Sharma", "Rohit Nagar", "Devender Yadav",
  "Arun Yadav", "Sanjay Singh", "Kuldeep Vats",
  "Jitender Yadav", "Shakuntala Khatak", "Dhirender Pundir",
];

const JJP_CANDIDATES = [
  "Dushyant Chautala", "Nirmal Singh", "Ram Kumar Gautam",
  "Devendra Babli", "Anoop Dhanak", "Ishwar Singh",
  "Jogi Ram Sihag", "Ramkumar Khatri", "Baljit Singh",
  "Chandershekhar", "Ranjit Singh Shekhpura", "Narender Chaudhary",
  "Sanjay Kabri", "Amit Sihag", "Prem Lal Sehrawat",
];

const AAP_CANDIDATES = [
  "Anurag Dhanda", "Prem Garg", "Satbir Singh",
  "Dharambir Bhatt", "Bhanu Pratap Yadav", "Rakesh Daultabad",
  "Gurcharan Singh", "Shiv Kumar", "Rajesh Kumar",
  "Dilbag Singh",
];

// ─── REALISTIC VOTE PATTERNS ─────────────────────────────────────────────────

function getRealisticVotes(region: string, party: string, isInldStronghold: boolean, year: number): {
  votes: number; voteShare: number; isWinner: boolean;
} {
  const baseVoters = region === "urban" ? 135000 : region === "semi-urban" ? 110000 : 90000;
  const turnout = 0.68 + (Math.random() * 0.12);
  const totalVotes = Math.round(baseVoters * turnout);

  // Vote share distribution depends on party and stronghold status
  const partyShares: Record<string, number> = {};

  if (isInldStronghold) {
    partyShares["INLD"] = 32 + Math.random() * 15; // 32-47%
    partyShares["BJP"] = 25 + Math.random() * 12;
    partyShares["INC"] = 15 + Math.random() * 10;
    partyShares["JJP"] = 8 + Math.random() * 8;
    partyShares["AAP"] = 3 + Math.random() * 5;
    partyShares["IND"] = 5 + Math.random() * 5;
  } else if (region === "urban") {
    // BJP strong in urban areas
    partyShares["BJP"] = 35 + Math.random() * 15;
    partyShares["INC"] = 22 + Math.random() * 12;
    partyShares["INLD"] = 18 + Math.random() * 12;
    partyShares["JJP"] = 10 + Math.random() * 8;
    partyShares["AAP"] = 5 + Math.random() * 8;
    partyShares["IND"] = 3 + Math.random() * 5;
  } else {
    // Rural split
    partyShares["BJP"] = 28 + Math.random() * 12;
    partyShares["INLD"] = 26 + Math.random() * 14;
    partyShares["INC"] = 20 + Math.random() * 10;
    partyShares["JJP"] = 12 + Math.random() * 8;
    partyShares["AAP"] = 4 + Math.random() * 6;
    partyShares["IND"] = 4 + Math.random() * 5;
  }

  // Normalize to 100%
  const total = Object.values(partyShares).reduce((a, b) => a + b, 0);
  Object.keys(partyShares).forEach(k => partyShares[k] = partyShares[k] / total * 100);

  const share = partyShares[party] ?? 5;
  const votes = Math.round(totalVotes * (share / 100));
  const maxShare = Math.max(...Object.values(partyShares));
  const isWinner = share === maxShare;

  return { votes, voteShare: Math.round(share * 10) / 10, isWinner };
}

// ─── MAIN SEED FUNCTION ───────────────────────────────────────────────────────

async function seed() {
  console.log("🗑️  Clearing existing data...");
  await db.execute(sql`TRUNCATE TABLE candidates, constituencies, party_history, sentiment_log, upload_staging RESTART IDENTITY CASCADE`);

  console.log("🌾 Seeding Haryana constituencies...");

  // Determine INLD strongholds (rural belts - Hisar, Sirsa, Fatehabad, Jind regions)
  const inldStrongholdDistricts = ["Hisar", "Sirsa", "Fatehabad", "Jind", "Bhiwani", "Charkhi Dadri"];

  const years = [2014, 2019, 2024];
  const insertedConstituencies: Array<{ id: number; name: string; district: string; region: string; isInld: boolean }> = [];

  for (const cData of HARYANA_CONSTITUENCIES) {
    const isInldStronghold = inldStrongholdDistricts.includes(cData.district);

    // Use 2024 data for main constituency record
    const year = 2024;
    const baseVoters = cData.region === "urban" ? 135000 : cData.region === "semi-urban" ? 110000 : 90000;
    const totalVoters = baseVoters + Math.round(Math.random() * 15000);
    const turnoutPct = 62 + Math.random() * 16;
    const totalVotesCast = Math.round(totalVoters * (turnoutPct / 100));

    // Determine winner
    const inldVotes = getRealisticVotes(cData.region, "INLD", isInldStronghold, year);
    const bjpVotes = getRealisticVotes(cData.region, "BJP", isInldStronghold, year);
    const incVotes = getRealisticVotes(cData.region, "INC", isInldStronghold, year);
    const jjpVotes = getRealisticVotes(cData.region, "JJP", isInldStronghold, year);
    const aapVotes = getRealisticVotes(cData.region, "AAP", isInldStronghold, year);

    const allParties = [
      { party: "INLD", votes: inldVotes.votes },
      { party: "BJP", votes: bjpVotes.votes },
      { party: "INC", votes: incVotes.votes },
      { party: "JJP", votes: jjpVotes.votes },
      { party: "AAP", votes: aapVotes.votes },
    ].sort((a, b) => b.votes - a.votes);

    const winner = allParties[0];
    const runnerUp = allParties[1];
    const margin = winner.votes - runnerUp.votes;

    // Calculate strength score
    let strengthScore = 50;
    if (winner.party === "INLD") strengthScore = 65 + Math.random() * 25;
    else if (margin / totalVotesCast < 0.05) strengthScore = 30 + Math.random() * 20; // close contest
    else strengthScore = 35 + Math.random() * 30;

    const inldRank = allParties.findIndex(p => p.party === "INLD");
    if (inldRank === 0) strengthScore = Math.max(strengthScore, 70); // INLD winning
    else if (inldRank === 1) strengthScore = 45 + Math.random() * 20; // close 2nd

    const [inserted] = await db.insert(constituenciesTable).values({
      name: cData.name,
      state: "Haryana",
      district: cData.district,
      totalVoters,
      totalVotesCast,
      turnoutPercent: Math.round(turnoutPct * 10) / 10,
      winningParty: winner.party,
      winningCandidate: getCandidate(winner.party, insertedConstituencies.length),
      winningVotes: winner.votes,
      margin,
      year,
      strengthScore: Math.round(strengthScore),
    }).returning();

    insertedConstituencies.push({ id: inserted.id, name: cData.name, district: cData.district, region: cData.region, isInld: winner.party === "INLD" });
  }

  console.log(`✅ Inserted ${insertedConstituencies.length} constituencies`);

  // ─── SEED CANDIDATES ───────────────────────────────────────────────────────
  console.log("👤 Seeding candidates...");

  const allCandidates = [];
  const year = 2024;

  for (const [i, con] of insertedConstituencies.entries()) {
    const isInldStronghold = inldStrongholdDistricts.includes(con.district);
    const parties = [
      { party: "INLD", candidates: INLD_CANDIDATES },
      { party: "BJP", candidates: BJP_CANDIDATES },
      { party: "INC", candidates: INC_CANDIDATES },
      { party: "JJP", candidates: JJP_CANDIDATES },
      { party: "AAP", candidates: AAP_CANDIDATES },
    ];

    const voteData: Record<string, { votes: number; share: number; isWinner: boolean }> = {};
    for (const { party } of parties) {
      const v = getRealisticVotes(con.region, party, isInldStronghold, year);
      voteData[party] = { votes: v.votes, share: v.voteShare, isWinner: v.isWinner };
    }

    // Find actual winner
    const maxVotes = Math.max(...Object.values(voteData).map(v => v.votes));
    Object.keys(voteData).forEach(k => {
      voteData[k].isWinner = voteData[k].votes === maxVotes;
    });

    for (const { party, candidates } of parties) {
      const d = voteData[party];
      allCandidates.push({
        name: candidates[i % candidates.length],
        party,
        constituencyId: con.id,
        votesReceived: d.votes,
        voteSharePercent: d.share,
        isWinner: d.isWinner,
        year,
        gender: Math.random() > 0.85 ? "Female" : "Male",
        age: 35 + Math.round(Math.random() * 30),
      });
    }
  }

  // Batch insert
  const BATCH = 100;
  for (let i = 0; i < allCandidates.length; i += BATCH) {
    await db.insert(candidatesTable).values(allCandidates.slice(i, i + BATCH));
  }
  console.log(`✅ Inserted ${allCandidates.length} candidates`);

  // ─── SEED PARTY HISTORY ────────────────────────────────────────────────────
  console.log("📊 Seeding party history...");
  const partyHistoryData = [
    // 2014
    { party: "BJP", year: 2014, seatsWon: 47, seatsContested: 87, totalVotes: 6780000, avgVoteShare: 33.2 },
    { party: "INLD", year: 2014, seatsWon: 19, seatsContested: 90, totalVotes: 3920000, avgVoteShare: 24.1 },
    { party: "INC", year: 2014, seatsWon: 15, seatsContested: 89, totalVotes: 3410000, avgVoteShare: 20.6 },
    { party: "AAP", year: 2014, seatsWon: 0, seatsContested: 46, totalVotes: 640000, avgVoteShare: 3.8 },
    { party: "BSP", year: 2014, seatsWon: 0, seatsContested: 88, totalVotes: 780000, avgVoteShare: 4.3 },
    // 2019
    { party: "BJP", year: 2019, seatsWon: 40, seatsContested: 90, totalVotes: 7210000, avgVoteShare: 36.5 },
    { party: "JJP", year: 2019, seatsWon: 10, seatsContested: 90, totalVotes: 2450000, avgVoteShare: 14.8 },
    { party: "INC", year: 2019, seatsWon: 31, seatsContested: 90, totalVotes: 5890000, avgVoteShare: 28.1 },
    { party: "INLD", year: 2019, seatsWon: 1, seatsContested: 88, totalVotes: 1240000, avgVoteShare: 6.1 },
    { party: "AAP", year: 2019, seatsWon: 0, seatsContested: 46, totalVotes: 340000, avgVoteShare: 2.4 },
    // 2024 projections
    { party: "BJP", year: 2024, seatsWon: 32, seatsContested: 90, totalVotes: 6890000, avgVoteShare: 31.2 },
    { party: "INLD", year: 2024, seatsWon: 21, seatsContested: 90, totalVotes: 4320000, avgVoteShare: 22.8 },
    { party: "INC", year: 2024, seatsWon: 28, seatsContested: 90, totalVotes: 5670000, avgVoteShare: 26.4 },
    { party: "JJP", year: 2024, seatsWon: 6, seatsContested: 85, totalVotes: 1870000, avgVoteShare: 10.1 },
    { party: "AAP", year: 2024, seatsWon: 1, seatsContested: 72, totalVotes: 890000, avgVoteShare: 5.8 },
  ];

  await db.insert(partyHistoryTable).values(partyHistoryData.map(d => ({
    ...d, state: "Haryana"
  })));
  console.log("✅ Inserted party history");

  // ─── SEED SENTIMENT LOGS ──────────────────────────────────────────────────
  console.log("💬 Seeding sentiment logs...");
  const sentimentTexts = {
    positive: [
      "INLD ki rally mein bahut bheed thi, log support kar rahe hain",
      "INLD ka agricultural policy bahut achha hai rural areas ke liye",
      "Abhay Singh Chautala ka charisma voters ko attract kar raha hai",
      "INLD ne kisan issues pe strong stand liya hai",
      "Jat community INLD ke saath solidly chal rahi hai",
      "INLD gaining strong ground in village areas",
      "Youth is connecting with INLD's development agenda",
    ],
    negative: [
      "BJP ka urban vote bank bahut strong dikh raha hai",
      "INC ki coalition strategy se votes split hone ka darr",
      "Anti-incumbency sentiment high hai kuch constituencies mein",
      "JJP ke split se kuch seats pe confusion hai",
      "Urban areas mein INLD ko challenge face karna padega",
    ],
    neutral: [
      "Voting pattern analysis chal raha hai multiple districts mein",
      "Election commission ne booth-level survey complete kiya",
      "Exit polls mix results de rahe hain Haryana ke liye",
      "Candidate lists finalize ho rahi hain election commission se",
    ],
  };

  const sentimentLogs = [];
  for (let day = 0; day < 30; day++) {
    const date = new Date();
    date.setDate(date.getDate() - (29 - day));
    const logsPerDay = 5 + Math.round(Math.random() * 10);

    for (let j = 0; j < logsPerDay; j++) {
      const types = ["positive", "negative", "neutral"] as const;
      // Bias toward positive for INLD dashboard
      const weights = [0.55, 0.28, 0.17];
      const rand = Math.random();
      const type = rand < weights[0] ? "positive" : rand < weights[0] + weights[1] ? "negative" : "neutral";
      const texts = sentimentTexts[type];
      const text = texts[Math.floor(Math.random() * texts.length)];

      const consId = insertedConstituencies[Math.floor(Math.random() * insertedConstituencies.length)].id;
      const score = type === "positive" ? 0.5 + Math.random() * 0.5 : type === "negative" ? 0.3 + Math.random() * 0.5 : 0.1 + Math.random() * 0.3;

      sentimentLogs.push({
        text,
        constituencyId: consId,
        source: Math.random() > 0.5 ? "field_report" : "social_media",
        sentiment: type,
        score: Math.round(score * 100) / 100,
      });
    }
  }

  const SBATCH = 100;
  for (let i = 0; i < sentimentLogs.length; i += SBATCH) {
    await db.insert(sentimentLogTable).values(sentimentLogs.slice(i, i + SBATCH));
  }
  console.log(`✅ Inserted ${sentimentLogs.length} sentiment logs`);

  console.log("\n🎉 Haryana data seed complete!");
  console.log(`   - ${insertedConstituencies.length} constituencies`);
  console.log(`   - ${allCandidates.length} candidates`);
  console.log(`   - ${partyHistoryData.length} party history records`);
  console.log(`   - ${sentimentLogs.length} sentiment logs`);

  process.exit(0);
}

function getCandidate(party: string, index: number): string {
  const map: Record<string, string[]> = {
    INLD: INLD_CANDIDATES, BJP: BJP_CANDIDATES,
    INC: INC_CANDIDATES, JJP: JJP_CANDIDATES, AAP: AAP_CANDIDATES,
  };
  const list = map[party] ?? INLD_CANDIDATES;
  return list[index % list.length];
}

seed().catch(console.error);
