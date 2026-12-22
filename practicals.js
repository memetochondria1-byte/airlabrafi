/* Safe, virtual-only models for the practical activities listed in the SSC 2026 board syllabus.
   These are conceptual simulations/calculators, not instructions for physical lab work. */
window.ProtivaPracticals = {
  physics: {
    0: {nameBn:"স্লাইড ক্যালিপার্সে পরিমাপ ও আয়তন",nameEn:"Slide-caliper measurement and volume",controls:[
      ["length","দৈর্ঘ্য","Length",1,20,0.5,8,"cm"],["width","প্রস্থ","Width",1,12,0.5,4,"cm"],["height","উচ্চতা","Height",1,10,0.5,3,"cm"]
    ],calc:v=>({result:v.length*v.width*v.height,unit:"cm³",formula:"V = l × w × h",bn:"তিনটি মাত্রা থেকে একটি আয়তাকার বস্তুর আয়তন নির্ণয় করা হয়। এটি আদর্শ মাত্রার simulation; যন্ত্রের বাস্তব পাঠ নয়।",en:"Volume is calculated from three dimensions. This is an idealized simulation, not a real instrument reading."})},
    1: {nameBn:"ঢালু তলে গড় দ্রুতি",nameEn:"Average speed on an inclined plane",controls:[
      ["distance","অতিক্রান্ত দূরত্ব","Distance travelled",0.5,5,0.1,2,"m"],["time","সময়","Elapsed time",0.5,10,0.1,2.5,"s"]
    ],calc:v=>({result:v.distance/v.time,unit:"m/s",formula:"v̄ = distance ÷ time",bn:"গড় দ্রুতি = মোট অতিক্রান্ত দূরত্ব ÷ মোট সময়।",en:"Average speed equals total distance travelled divided by elapsed time."})},
    3: {nameBn:"শারীরিক ক্ষমতার ধারণাগত মডেল",nameEn:"Conceptual model of physical power",controls:[
      ["mass","ভর","Mass",20,100,1,60,"kg"],["height","উচ্চতা","Vertical height",0.2,3,0.1,1.5,"m"],["time","সময়","Time",1,30,1,5,"s"]
    ],calc:v=>({result:v.mass*9.81*v.height/v.time,unit:"W",formula:"P = mgh ÷ t",bn:"মাধ্যাকর্ষণের বিরুদ্ধে কাজের হার থেকে ক্ষমতার ধারণা বোঝানো হয়েছে। ফলটি একটি idealized estimate।",en:"Power is estimated from the rate of work against gravity. This is an idealized model."})}
  },
  chemistry: {
    1: {nameBn:"দ্রবণ থেকে স্ফটিকের ধারণাগত মডেল",nameEn:"Conceptual crystallization model",controls:[
      ["water","পানির ভর","Water mass",20,200,5,100,"g"],["solute","দ্রবের ভর","Solute mass",1,100,1,45,"g"],["solubility","দ্রাব্যতা","Solubility",10,100,1,36,"g / 100g water"]
    ],calc:v=>({result:Math.max(0,v.solute-v.solubility*v.water/100),unit:"g theoretical crystals",formula:"m(crystals) = max[0, m(solute) − solubility × m(water)/100]",bn:"নির্বাচিত তাপমাত্রায় দ্রাব্যতার সীমা ছাড়ানো অংশকে সম্ভাব্য স্ফটিকের ভর হিসেবে দেখানো হয়।",en:"The model estimates the excess solute beyond the selected solubility limit. Actual crystallization depends on conditions."})},
    4: {nameBn:"আয়নিক ও সমযোজী যৌগের পরিবাহিতা",nameEn:"Ionic vs covalent conductivity",controls:[
      ["compound","যৌগের ধরন","Compound type",0,1,1,0,""],
      ["concentration","ঘনমাত্রা","Concentration",0.1,2,0.1,1,"mol/L"]
    ],calc:v=>{const ionic=v.compound<0.5;return {result:(ionic?100:2)*v.concentration,unit:"relative conductivity",formula:ionic?"Ionic model: conductivity ∝ concentration":"Covalent model: low mobile-ion count",bn:ionic?"এই ধারণাগত মডেলে আয়নিক দ্রবণে চলনশীল আয়নের কারণে তুলনামূলক বেশি পরিবাহিতা দেখানো হয়।":"এই ধারণাগত মডেলে সমযোজী পদার্থে চলনশীল আয়ন কম থাকায় কম পরিবাহিতা দেখানো হয়।",en:ionic?"The conceptual ionic model shows higher conductivity due to mobile ions.":"The conceptual covalent model shows lower conductivity because fewer mobile ions are present."};}},
    5: {nameBn:"০.১ M সোডিয়াম কার্বনেট দ্রবণ ক্যালকুলেটর",nameEn:"0.1 M sodium carbonate solution calculator",controls:[
      ["volume","দ্রবণের আয়তন","Solution volume",50,1000,25,250,"mL"]
    ],calc:v=>({result:0.1*(v.volume/1000)*105.99,unit:"g Na₂CO₃ (calculated)",formula:"m = C × V × Mᵣ",bn:"০.১ mol/L ঘনমাত্রা, নির্ধারিত আয়তন এবং Na₂CO₃-এর মোলার ভর ব্যবহার করে তাত্ত্বিক ভর গণনা।",en:"Calculates theoretical solute mass from 0.1 mol/L concentration, selected volume and molar mass."})},
    6: {nameBn:"কার্বন ডাই-অক্সাইড উৎপাদনের স্টইকিওমেট্রি",nameEn:"Carbon dioxide reaction stoichiometry",controls:[
      ["carbonate","কার্বনেটের পরিমাণ","Carbonate amount",1,50,1,20,"mmol"],["acid","অম্লের সমতুল্য পরিমাণ","Acid equivalent",1,60,1,25,"mmol"]
    ],calc:v=>{const n=Math.min(v.carbonate,v.acid);return {result:n*22.4,unit:"mL CO₂ at STP (theoretical)",formula:"n(CO₂) = limiting reagent; V = n × 22.4 L/mol",bn:"সাম্যকৃত বিক্রিয়ার মোল অনুপাত থেকে সীমাবদ্ধ বিকারক ও তাত্ত্বিক গ্যাসের আয়তন দেখানো হয়। কোনো বাস্তব রাসায়নিক ব্যবহারের নির্দেশনা নয়।",en:"Uses stoichiometric mole ratios to estimate the limiting reagent and theoretical gas volume. This is not a procedure for handling chemicals."};}},
    2: {nameBn:"কপার সালফেট স্ফটিকে স্ফটিকজলের শতকরা হার",nameEn:"Water of crystallization in copper sulfate",controls:[
      ["hydrate","হাইড্রেটের ভর","Hydrate mass",1,50,1,10,"g"]
    ],calc:v=>({result:v.hydrate*(5*18.015/(159.61+5*18.015)),unit:"g H₂O (theoretical)",formula:"%H₂O = 5M(H₂O) ÷ M(CuSO₄·5H₂O) × 100",bn:"CuSO₄·5H₂O-এর সংকেত থেকে স্ফটিকজলের তাত্ত্বিক ভর গণনা করা হয়।",en:"Calculates the theoretical water mass from the formula CuSO₄·5H₂O."})}
  },
  biology: {
    1: {nameBn:"উদ্ভিদকোষ ও প্রাণীকোষ পর্যবেক্ষণ মডেল",nameEn:"Plant cell vs animal cell observation",controls:[
      ["cell","কোষের ধরন","Cell type",0,1,1,0,""]
    ],calc:v=>({result:v.cell<0.5?4:3,unit:"key structures highlighted",formula:v.cell<0.5?"Plant cell: wall · chloroplast · large vacuole · nucleus":"Animal cell: membrane · cytoplasm · nucleus",bn:v.cell<0.5?"উদ্ভিদকোষের বৈশিষ্ট্যপূর্ণ কোষপ্রাচীর, ক্লোরোপ্লাস্ট ও বড় কোষগহ্বর দেখানো হয়েছে।":"প্রাণীকোষের কোষঝিল্লি, সাইটোপ্লাজম ও নিউক্লিয়াস দেখানো হয়েছে।",en:v.cell<0.5?"Highlights the plant cell wall, chloroplasts and large vacuole.":"Highlights the animal cell membrane, cytoplasm and nucleus."})},
    3: {nameBn:"সালোকসংশ্লেষে আলো ও ক্লোরোফিলের ভূমিকা",nameEn:"Light and chlorophyll in photosynthesis",controls:[
      ["light","আলোর প্রাপ্যতা","Light availability",0,100,1,70,"%"],["chlorophyll","ক্লোরোফিল","Chlorophyll",0,100,1,80,"%"]
    ],calc:v=>({result:v.light*v.chlorophyll/100,unit:"relative photosynthesis index",formula:"Relative rate ∝ light × chlorophyll",bn:"আলো ও ক্লোরোফিলের প্রাপ্যতা কমলে মডেলে সালোকসংশ্লেষের আপেক্ষিক হার কমে।",en:"The model's relative photosynthesis index falls when light or chlorophyll availability is reduced."})},
    10: {nameBn:"ফুলের স্তবক শনাক্তকরণ",nameEn:"Flower whorl identification",controls:[
      ["sepals","বৃতি পত্র","Sepals",0,12,1,4,""],["petals","পাপড়ি","Petals",0,12,1,4,""],["stamens","পুংকেশর","Stamens",0,30,1,6,""],["carpels","গর্ভকেশর","Carpels",0,8,1,1,""]
    ],calc:v=>({result:v.sepals+v.petals+v.stamens+v.carpels,unit:"parts counted",formula:"Total = sepals + petals + stamens + carpels",bn:"ফুলের চারটি স্তবকের অংশসংখ্যা পরিবর্তন করে গঠন পর্যবেক্ষণ করুন।",en:"Change the part counts to explore the four floral whorls."})},
    3.1: {nameBn:"শ্বসনে তাপ নির্গমনের ধারণাগত মডেল",nameEn:"Conceptual heat release in respiration",controls:[
      ["mass","নমুনার ভর","Sample mass",1,20,1,5,"g"],["rise","তাপমাত্রা পরিবর্তন","Temperature change",0.1,10,0.1,1.5,"°C"],["time","সময়","Time",1,30,1,10,"min"]
    ],calc:v=>({result:v.mass*4.18*v.rise/(v.time*60),unit:"W (idealized)",formula:"P ≈ mcΔT ÷ t",bn:"তাপমাত্রা পরিবর্তন থেকে সরলীকৃত তাপ-নির্গমনের হার অনুমান করা হয়; এটি বাস্তব পরীক্ষার ফল নয়।",en:"A simplified heat-release rate is estimated from temperature change; this is not a real experimental measurement."})}
  },
  highermath: {
    3: {nameBn:"ত্রিভুজের ক্ষেত্রফল ও জ্যামিতিক নির্মাণ",nameEn:"Triangle area and geometric construction",controls:[
      ["a","বাহু a","Side a",2,12,0.5,5,"unit"],["b","বাহু b","Side b",2,12,0.5,6,"unit"],["c","বাহু c","Side c",2,12,0.5,7,"unit"]
    ],calc:v=>{const valid=v.a+v.b>v.c&&v.a+v.c>v.b&&v.b+v.c>v.a;const s=(v.a+v.b+v.c)/2;return {result:valid?Math.sqrt(s*(s-v.a)*(s-v.b)*(s-v.c)):0,unit:valid?"square units":"invalid triangle",formula:"A = √[s(s−a)(s−b)(s−c)]",bn:valid?"হেরনের সূত্র ব্যবহার করে বৈধ ত্রিভুজের ক্ষেত্রফল নির্ণয় করা হয়।":"এই বাহুগুলো দিয়ে ত্রিভুজ গঠন সম্ভব নয়; বাহুর যোগফল শর্ত পূরণ করুন।",en:valid?"Heron's formula calculates the area of a valid triangle.":"These side lengths cannot form a triangle; the triangle inequality is not satisfied."};}},
    0: {nameBn:"ফাংশনের লেখচিত্র ও বিপরীত ফাংশন",nameEn:"Function graph and inverse function",controls:[
      ["slope","ঢাল m","Slope m",-5,5,0.1,2,""],["intercept","ছেদক c","Intercept c",-10,10,0.5,1,""],["x","ইনপুট x","Input x",-10,10,0.5,3,""]
    ],calc:v=>({result:v.slope===0?"No inverse":(v.slope*v.x+v.intercept),unit:v.slope===0?"constant function":"f(x)",formula:"f(x)=mx+c; f⁻¹(y)=(y−c)/m",bn:v.slope===0?"শূন্য ঢালে ফাংশনটি এক-এক নয়, তাই এর বিপরীত ফাংশন নেই।":"রৈখিক ফাংশনের মান এবং বিপরীত ফাংশনের সম্পর্ক অনুসন্ধান করুন।",en:v.slope===0?"A zero slope is not one-to-one, so it has no inverse function.":"Explore a linear function and its inverse relationship."})},
    8: {nameBn:"সূচকীয় ও লগারিদমীয় লেখচিত্র",nameEn:"Exponential and logarithmic graphs",controls:[
      ["base","ভিত্তি b","Base b",1.1,5,0.1,2,""],["power","সূচক x","Exponent x",-3,3,0.1,2,""]
    ],calc:v=>({result:Math.pow(v.base,v.power),unit:"bˣ",formula:"y = bˣ; logᵦ(y) = x",bn:"ভিত্তি ও সূচক পরিবর্তন করে সূচকীয় ফাংশনের বৃদ্ধি দেখুন।",en:"Change the base and exponent to explore exponential growth."})},
    "8.1": {nameBn:"লগ ও প্রতিলগ ক্যালকুলেটর",nameEn:"Logarithm and antilogarithm calculator",controls:[
      ["number","লগের সংখ্যা x","Number x",1,10000,1,100,""],["base","ভিত্তি b","Base b",2,10,1,2,""],["logValue","লগ মান y","Log value y",-3,3,0.1,3,""]
    ],calc:v=>({result:"log_"+v.base+"("+v.number+") = "+(Math.log(v.number)/Math.log(v.base)).toFixed(3)+" · antilog = "+Math.pow(v.base,v.logValue).toFixed(3),unit:"calculated values",formula:"logᵦ(x) = ln(x)/ln(b); antilogᵦ(y) = bʸ",bn:"ভিত্তি, সংখ্যা ও লগ মান পরিবর্তন করে লগারিদম এবং প্রতিলগের সম্পর্ক দেখুন।",en:"Change the base, number and logarithm value to explore logarithms and antilogarithms."})},
    7: {nameBn:"কোণের ত্রিকোণমিতিক অনুপাত",nameEn:"Trigonometric ratios of an angle",controls:[
      ["angle","কোণ","Angle",0,89,1,30,"°"]
    ],calc:v=>({result:Math.sin(v.angle*Math.PI/180),unit:"sin θ",formula:"sin θ = opposite ÷ hypotenuse",bn:"কোণ পরিবর্তনের সঙ্গে sine, cosine ও tangent অনুপাত কীভাবে বদলায় তা দেখুন।",en:"Explore how sine, cosine and tangent ratios change with the angle."})}
  }
};
