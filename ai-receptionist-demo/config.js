// Per-client config. For a real client, Claude fills this from the client's FAQ form.
window.WAA_CONFIG = {
  business: "Smile Care Dental Clinic",
  demo: true,
  botName: "Smile Care Assistant",
  phone: "+91 90000 00000 (demo)",
  handoverText: "Main aapko hamari team se connect karta hoon. Please call/WhatsApp karein: +91 90000 00000 (demo number). Ya apna naam aur number likh dijiye, team aapko call karegi.",
  address: "Shop 12, Green Park Market, Sector 21 (demo address, fictional)",
  timings: "Mon-Sat 10:00 AM to 8:00 PM, Sunday 10:00 AM to 2:00 PM",
  slots: ["10:00","11:00","12:00","13:00","16:00","17:00","18:00","19:00"],
  sundaySlots: ["10:00","11:00","12:00","13:00"],
  // Backend URL for AI mode (Cloudflare Worker). Empty = free FAQ mode (no API cost).
  backend: "",
  faqs: [
    { id:"timing", keys:["timing","time","khula","open","band","close","kab","hours","sunday","ravivar"],
      a:"Clinic ke timings: Mon-Sat 10 AM se 8 PM, Sunday 10 AM se 2 PM. Appointment book karni hai?" },
    { id:"location", keys:["address","location","kahan","where","pata","map","jagah","directions"],
      a:"Hum Shop 12, Green Park Market, Sector 21 mein hain (demo address). Market ke main gate se 2 minute paidal." },
    { id:"parking", keys:["parking","car","gaadi","bike"],
      a:"Haan, market mein free parking hai, clinic ke saamne 2-wheeler parking bhi hai." },
    { id:"price_consult", keys:["consult","consultation","checkup","check-up","fees","fee","charges","kitna","kitne","kitni","paise","price","cost","rate"],
      a:"Rates (demo):\n• Consultation + check-up: Rs 300\n• Scaling / cleaning: Rs 1,200\n• Filling: Rs 1,000 se\n• Root canal (RCT): Rs 4,500 se\n• Teeth whitening: Rs 6,000\n• Braces: Rs 35,000 se\nFinal cost doctor check-up ke baad batate hain. Appointment book karoon?" },
    { id:"services", keys:["service","treatment","ilaj","kya kya","braces","rct","root canal","cleaning","whitening","implant","filling","scaling"],
      a:"Hamare services: check-up, cleaning/scaling, filling, root canal, braces/aligners, teeth whitening, implants, kids dentistry. Kisi ka rate jaanna hai ya appointment chahiye?" },
    { id:"payment", keys:["upi","card","cash","payment","emi","insurance"],
      a:"Cash, UPI aur card sab chalta hai. Braces aur implants par no-cost EMI (demo). Insurance ke liye front desk se confirm kar lijiye." },
    { id:"docs", keys:["document","report","xray","x-ray","kya laana","bring","laun"],
      a:"Pehli visit par: koi purani dental report ya X-ray ho to le aaiye, aur agar koi dawai chal rahi hai to uska naam. Bas itna hi." },
    { id:"doctor", keys:["doctor","dr","dentist","kaun"],
      a:"Dr. A. Sharma (BDS, MDS, demo) aur Dr. R. Mehta (BDS, demo) clinic mein hain. Appointment kisi ke saath bhi book ho sakta hai." },
    { id:"kids", keys:["bacha","bachche","child","kid","baby"],
      a:"Haan, bachchon ka check-up bhi hota hai (3 saal se upar). Appointment book karoon?" }
  ],
  // Words that mean the user wants medical advice -> safe reply + offer appointment (never advice).
  medicalKeys:["dard","pain","swelling","sujan","blood","khoon","medicine","dawai","tablet","painkiller","infection","pus","bleeding","kya karun","kya karoon","should i","antibiotic","emergency"],
  medicalReply:"Mujhe maaf kijiye, main medical salah nahi de sakta. Doctor hi check karke sahi bata payenge. Main aapke liye jaldi ka appointment book kar sakta hoon. Agar dard bahut zyada hai ya emergency hai, to turant +91 90000 00000 par call karein ya nazdeeki hospital jaayein."
};
