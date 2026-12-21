/* Sample products for the preview. The makers are made up; nothing here is real or for sale.
   Each text field holds English, Hindi and Odia. */
(function () {
  const L = (en, hi, od) => ({ en, hi, od });
  window.VV_PRODUCTS = [
    {
      id: "pot", kind: "pot", hue: "#c4622d", price: 450, weight: 3, size: 3, sealed: false, year: 2024, homes: 86,
      name: L("Terracotta water pot", "टेराकोटा पानी का मटका", "ଟେରାକୋଟା ପାଣି ମାଠିଆ"),
      maker: L("Mati Ghar", "माटी घर", "ମାଟି ଘର"),
      place: L("Khurda, Odisha", "खुर्दा, ओडिशा", "ଖୋର୍ଦ୍ଧା, ଓଡ଼ିଶା"),
      story: L("Three generations of potters shape each pot on a hand wheel and fire it in a wood kiln.",
        "कुम्हारों की तीन पीढ़ियाँ हर मटके को हाथ के चाक पर गढ़ती हैं और लकड़ी के भट्ठे में पकाती हैं।",
        "କୁମ୍ଭାରଙ୍କ ତିନି ପିଢ଼ି ପ୍ରତ୍ୟେକ ମାଠିଆକୁ ହାତ ଚକରେ ଗଢ଼ନ୍ତି ଓ କାଠ ଭାଟିରେ ପୋଡ଼ନ୍ତି।"),
      concept: L("Cool water without electricity.", "बिना बिजली के ठंडा पानी।", "ବିଦ୍ୟୁତ ବିନା ଥଣ୍ଡା ପାଣି।"),
      why: L("So clay keeps its place in every kitchen.", "ताकि मिट्टी हर रसोई में अपनी जगह बनाए रखे।", "ଯେପରି ମାଟି ପ୍ରତ୍ୟେକ ରୋଷେଇଘରେ ନିଜ ସ୍ଥାନ ରଖେ।"),
      voices: [
        { r: 5, t: L("Water stays cool all afternoon.", "पानी पूरी दोपहर ठंडा रहता है।", "ପାଣି ସାରା ଅପରାହ୍ନ ଥଣ୍ଡା ରହେ।") },
        { r: 4, t: L("Beautiful, a little heavier than I thought.", "सुंदर है, सोचा था उससे थोड़ा भारी।", "ସୁନ୍ଦର, ଭାବିଥିବାଠୁ ଟିକେ ଭାରୀ।") }
      ],
      threads: [
        { state: "resolved", days: 6, proof: true, msgs: [
          ["buyer", L("A hairline crack near the neck after a week.", "एक हफ़्ते बाद गर्दन के पास बारीक दरार।", "ଏକ ସପ୍ତାହ ପରେ ବେକ ପାଖରେ ସରୁ ଫାଟ।")],
          ["seller", L("Sorry. A new pot is on its way, packed with more straw.", "माफ़ कीजिए। नया मटका आ रहा है, ज़्यादा पुआल में पैक।", "କ୍ଷମା କରନ୍ତୁ। ନୂଆ ମାଠିଆ ଆସୁଛି, ଅଧିକ ନଡ଼ାରେ ପ୍ୟାକ୍।")],
          ["buyer", L("Got it, perfect this time. Closing this.", "मिल गया, इस बार बिल्कुल ठीक। बंद कर रहा हूँ।", "ମିଳିଗଲା, ଏଥର ଠିକ୍। ବନ୍ଦ କରୁଛି।")]
        ] }
      ],
      future: [
        { src: "buyer", t: L("A tap at the bottom", "नीचे एक नल", "ତଳେ ଗୋଟିଏ ଟ୍ୟାପ୍") },
        { src: "us", t: L("A lighter clay mix for shipping far", "दूर भेजने के लिए हल्की मिट्टी", "ଦୂରକୁ ପଠାଇବା ପାଇଁ ହାଲୁକା ମାଟି") }
      ]
    },
    {
      id: "dupatta", kind: "cloth", hue: "#b0234a", price: 1250, weight: 0.3, size: 1, sealed: false, year: 2025, homes: 41,
      name: L("Ikat cotton dupatta", "इकत सूती दुपट्टा", "ଇକତ କପା ଓଢ଼ଣୀ"),
      maker: L("Bunkar Didi", "बुनकर दीदी", "ବୁଣକର ଦିଦି"),
      place: L("Bargarh, Odisha", "बरगढ़, ओडिशा", "ବରଗଡ଼, ଓଡ଼ିଶା"),
      story: L("Each thread is tied and dyed before weaving, so the pattern lives inside the cloth.",
        "बुनाई से पहले हर धागा बाँधकर रंगा जाता है, इसलिए नमूना कपड़े के भीतर बसता है।",
        "ବୁଣିବା ପୂର୍ବରୁ ପ୍ରତ୍ୟେକ ସୂତା ବାନ୍ଧି ରଙ୍ଗ କରାଯାଏ, ତେଣୁ ନକ୍ସା ଲୁଗା ଭିତରେ ରହେ।"),
      concept: L("Old patterns, light enough for every day.", "पुराने नमूने, हर दिन के लिए हल्के।", "ପୁରୁଣା ନକ୍ସା, ପ୍ରତିଦିନ ପାଇଁ ହାଲୁକା।"),
      why: L("Women in our lane weave together and earn at home.", "हमारी गली की महिलाएँ साथ बुनती हैं और घर से कमाती हैं।", "ଆମ ଗଳିର ମହିଳାମାନେ ଏକାଠି ବୁଣନ୍ତି ଓ ଘରୁ ରୋଜଗାର କରନ୍ତି।"),
      voices: [
        { r: 5, t: L("Soft and the colours are deep.", "मुलायम है और रंग गहरे हैं।", "କୋମଳ ଓ ରଙ୍ଗ ଗାଢ଼।") },
        { r: 3, t: L("Lighter red than the photo.", "तस्वीर से हल्का लाल।", "ଫଟୋଠୁ ହାଲୁକା ଲାଲ।") }
      ],
      threads: [
        { state: "open", days: 3, proof: true, msgs: [
          ["buyer", L("The red is lighter than the photo showed.", "लाल रंग तस्वीर से हल्का है।", "ଲାଲ ରଙ୍ଗ ଫଟୋଠୁ ହାଲୁକା।")],
          ["seller", L("Natural dye changes in daylight. I have added a daylight photo; I can send another piece if you like.", "प्राकृतिक रंग धूप में बदलता है। मैंने धूप वाली तस्वीर जोड़ दी है; चाहें तो दूसरा भेज दूँ।", "ପ୍ରାକୃତିକ ରଙ୍ଗ ଦିନ ଆଲୁଅରେ ବଦଳେ। ମୁଁ ଦିନ ଆଲୁଅର ଫଟୋ ଯୋଡ଼ିଛି; ଚାହିଁଲେ ଆଉ ଗୋଟିଏ ପଠାଇବି।")]
        ] }
      ],
      future: [
        { src: "buyer", t: L("Photos in daylight and in lamp light", "धूप और दीये की रोशनी में तस्वीरें", "ଦିନ ଆଲୁଅ ଓ ଦୀପ ଆଲୁଅରେ ଫଟୋ") },
        { src: "seller", t: L("A matching stole for men", "पुरुषों के लिए मेल खाता स्टोल", "ପୁରୁଷଙ୍କ ପାଇଁ ମେଳ ଖାଉଥିବା ଷ୍ଟୋଲ୍") }
      ]
    },
    {
      id: "patta", kind: "painting", hue: "#d39b1a", price: 2200, weight: 0.5, size: 2, sealed: false, year: 2023, homes: 19,
      name: L("Pattachitra on cloth", "कपड़े पर पट्टचित्र", "ଲୁଗା ଉପରେ ପଟ୍ଟଚିତ୍ର"),
      maker: L("Rang Ghar", "रंग घर", "ରଙ୍ଗ ଘର"),
      place: L("Puri, Odisha", "पुरी, ओडिशा", "ପୁରୀ, ଓଡ଼ିଶା"),
      story: L("Painted with stone colours and a squirrel-hair brush over twelve days.",
        "पत्थर के रंगों और बारीक ब्रश से बारह दिनों में बनाया गया।",
        "ପଥର ରଙ୍ଗ ଓ ସରୁ ତୂଳୀରେ ବାର ଦିନ ଧରି ଆଙ୍କାଯାଇଛି।"),
      concept: L("Stories from the temple walls for your wall.", "मंदिर की दीवारों की कहानियाँ आपकी दीवार के लिए।", "ମନ୍ଦିର କାନ୍ଥର କାହାଣୀ ଆପଣଙ୍କ କାନ୍ଥ ପାଇଁ।"),
      why: L("So the young in our village keep painting.", "ताकि हमारे गाँव के युवा चित्र बनाते रहें।", "ଯେପରି ଆମ ଗାଁର ଯୁବକମାନେ ଚିତ୍ର ଆଙ୍କୁଥାନ୍ତି।"),
      voices: [
        { r: 5, t: L("Every line is alive.", "हर रेखा जीवित है।", "ପ୍ରତ୍ୟେକ ରେଖା ଜୀବନ୍ତ।") },
        { r: 5, t: L("Packed in a tube, arrived perfect.", "ट्यूब में पैक, बिल्कुल ठीक पहुँचा।", "ଟ୍ୟୁବରେ ପ୍ୟାକ୍, ଠିକ୍ ପହଞ୍ଚିଲା।") }
      ],
      threads: [],
      future: [
        { src: "us", t: L("A small size for gifting", "उपहार के लिए छोटा आकार", "ଉପହାର ପାଇଁ ଛୋଟ ଆକାର") },
        { src: "buyer", t: L("A note telling the story painted", "चित्र की कहानी बताता एक पत्र", "ଆଙ୍କା କାହାଣୀ କହୁଥିବା ଏକ ଚିଠି") }
      ]
    },
    {
      id: "honey", kind: "jar", hue: "#e09a00", price: 380, weight: 0.7, size: 1, sealed: true, year: 2025, homes: 132,
      name: L("Wild forest honey, 500 g", "जंगली शहद, 500 ग्राम", "ଜଙ୍ଗଲି ମହୁ, 500 ଗ୍ରାମ"),
      maker: L("Van Madhu", "वन मधु", "ବନ ମଧୁ"),
      place: L("Mayurbhanj, Odisha", "मयूरभंज, ओडिशा", "ମୟୂରଭଞ୍ଜ, ଓଡ଼ିଶା"),
      story: L("Collected from wild hives by forest families, filtered once and never heated.",
        "जंगल के परिवार जंगली छत्तों से इकट्ठा करते हैं, एक बार छानते हैं, कभी गरम नहीं करते।",
        "ଜଙ୍ଗଲ ପରିବାର ଜଙ୍ଗଲି ମହୁଫେଣାରୁ ସଂଗ୍ରହ କରନ୍ତି, ଥରେ ଛାଣନ୍ତି, କେବେ ଗରମ କରନ୍ତି ନାହିଁ।"),
      concept: L("Honey as the forest made it.", "शहद वैसा ही जैसा जंगल ने बनाया।", "ମହୁ ଯେମିତି ଜଙ୍ଗଲ ତିଆରି କଲା।"),
      why: L("A fair price keeps the hives and the forest alive.", "उचित दाम से छत्ते और जंगल ज़िंदा रहते हैं।", "ଉଚିତ ଦାମରେ ମହୁଫେଣା ଓ ଜଙ୍ଗଲ ବଞ୍ଚେ।"),
      voices: [
        { r: 5, t: L("Tastes of flowers, not sugar.", "फूलों का स्वाद, चीनी का नहीं।", "ଫୁଲର ସ୍ୱାଦ, ଚିନିର ନୁହେଁ।") },
        { r: 4, t: L("Seal and expiry were checked at my door.", "सील और समाप्ति तिथि दरवाज़े पर जाँची गई।", "ସିଲ୍ ଓ ମିଆଦ ମୋ ଦ୍ୱାରରେ ଯାଞ୍ଚ ହେଲା।") }
      ],
      threads: [],
      future: [
        { src: "seller", t: L("A 250 g jar for first tasters", "पहली बार चखने वालों के लिए 250 ग्राम", "ପ୍ରଥମ ଥର ଚାଖୁଥିବାଙ୍କ ପାଇଁ 250 ଗ୍ରାମ") },
        { src: "us", t: L("A label with the season of harvest", "कटाई के मौसम वाला लेबल", "ସଂଗ୍ରହ ଋତୁ ଲେଖାଥିବା ଲେବେଲ୍") }
      ]
    },
    {
      id: "cookies", kind: "cookies", hue: "#8a5a2b", price: 220, weight: 0.4, size: 1, sealed: true, year: 2026, homes: 64,
      name: L("Ragi millet cookies", "रागी मिलेट कुकीज़", "ମାଣ୍ଡିଆ କୁକିଜ୍"),
      maker: L("Ragi Rasoi", "रागी रसोई", "ମାଣ୍ଡିଆ ରୋଷେଇ"),
      place: L("Koraput, Odisha", "कोरापुट, ओडिशा", "କୋରାପୁଟ, ଓଡ଼ିଶା"),
      story: L("Baked in small batches with jaggery and ragi from our own fields.",
        "अपने खेतों की रागी और गुड़ से छोटी खेप में बेक की गई।",
        "ନିଜ ଜମିର ମାଣ୍ଡିଆ ଓ ଗୁଡ଼ରେ ଛୋଟ ଛୋଟ ଭାଗରେ ବେକ୍।"),
      concept: L("A sweet that is also food.", "एक मिठाई जो भोजन भी है।", "ଏକ ମିଠା ଯାହା ଖାଦ୍ୟ ବି।"),
      why: L("Children in our village loved them more than biscuits.", "हमारे गाँव के बच्चों को ये बिस्कुट से ज़्यादा पसंद आईं।", "ଆମ ଗାଁର ପିଲାମାନେ ବିସ୍କୁଟଠୁ ଅଧିକ ଭଲ ପାଇଲେ।"),
      voices: [
        { r: 4, t: L("Crunchy, not too sweet.", "कुरकुरी, ज़्यादा मीठी नहीं।", "କୁରକୁରିଆ, ଅଧିକ ମିଠା ନୁହେଁ।") },
        { r: 5, t: L("My kids finish the box in a day.", "मेरे बच्चे एक दिन में डिब्बा खत्म कर देते हैं।", "ମୋ ପିଲାମାନେ ଦିନକରେ ବାକ୍ସ ଶେଷ କରନ୍ତି।") }
      ],
      threads: [],
      future: [
        { src: "buyer", t: L("A version without jaggery", "बिना गुड़ वाला संस्करण", "ଗୁଡ଼ ବିନା ସଂସ୍କରଣ") },
        { src: "seller", t: L("Foxtail millet with sesame", "तिल के साथ कंगनी", "ରାଶି ସହ କାଙ୍ଗୁ") }
      ]
    },
    {
      id: "lamp", kind: "lamp", hue: "#5f8f3a", price: 890, weight: 0.8, size: 2, sealed: false, year: 2025, homes: 27,
      name: L("Woven bamboo lamp", "बुना हुआ बाँस का लैंप", "ବୁଣା ବାଉଁଶ ଲ୍ୟାମ୍ପ"),
      maker: L("Baans Roshni", "बाँस रोशनी", "ବାଉଁଶ ରୋଶନି"),
      place: L("Kandhamal, Odisha", "कंधमाल, ओडिशा", "କନ୍ଧମାଳ, ଓଡ଼ିଶା"),
      story: L("Split bamboo woven into a soft lantern that throws patterned light on the walls.",
        "चीरे हुए बाँस से बुनी नरम लालटेन, जो दीवारों पर नमूनेदार रोशनी डालती है।",
        "ଚିରା ବାଉଁଶରେ ବୁଣା ନରମ ଲଣ୍ଠନ, ଯାହା କାନ୍ଥରେ ନକ୍ସାଦାର ଆଲୁଅ ପକାଏ।"),
      concept: L("Light that feels like evening in a village.", "रोशनी जो गाँव की शाम जैसी लगे।", "ଆଲୁଅ ଯାହା ଗାଁ ସନ୍ଧ୍ୟା ପରି ଲାଗେ।"),
      why: L("Bamboo grows back fast; plastic never goes away.", "बाँस जल्दी उगता है; प्लास्टिक कभी नहीं जाता।", "ବାଉଁଶ ଶୀଘ୍ର ବଢ଼େ; ପ୍ଲାଷ୍ଟିକ୍ କେବେ ଯାଏ ନାହିଁ।"),
      voices: [
        { r: 4, t: L("Lovely shadows at night.", "रात में सुंदर परछाइयाँ।", "ରାତିରେ ସୁନ୍ଦର ଛାଇ।") },
        { r: 2, t: L("The holder came loose.", "होल्डर ढीला निकला।", "ହୋଲ୍ଡର ଢିଲା ଥିଲା।") }
      ],
      threads: [
        { state: "open", days: 21, stuck: true, proof: false, msgs: [
          ["buyer", L("The bulb holder came loose after two days.", "दो दिन बाद बल्ब होल्डर ढीला हो गया।", "ଦୁଇ ଦିନ ପରେ ବଲ୍ବ ହୋଲ୍ଡର ଢିଲା ହୋଇଗଲା।")]
        ], nudge: L("Your product got a bad review. What will you do to make it right?", "आपके उत्पाद को खराब समीक्षा मिली है। इसे ठीक करने के लिए आप क्या करेंगे?", "ଆପଣଙ୍କ ଉତ୍ପାଦକୁ ଖରାପ ସମୀକ୍ଷା ମିଳିଛି। ଏହାକୁ ଠିକ୍ କରିବାକୁ ଆପଣ କ'ଣ କରିବେ?") }
      ],
      future: [
        { src: "buyer", t: L("A screw-fixed holder", "पेंच से कसा होल्डर", "ସ୍କ୍ରୁ ଲଗା ହୋଲ୍ଡର") },
        { src: "us", t: L("A solar version for homes without power", "बिना बिजली वाले घरों के लिए सोलर", "ବିଦ୍ୟୁତ ନଥିବା ଘର ପାଇଁ ସୋଲାର") }
      ]
    },
    {
      id: "horse", kind: "horse", hue: "#a8782c", price: 1650, weight: 1.2, size: 2, sealed: false, year: 2022, homes: 33,
      name: L("Dhokra brass horse", "ढोकरा पीतल का घोड़ा", "ଢୋକରା ପିତଳ ଘୋଡ଼ା"),
      maker: L("Dhatu Shilpi", "धातु शिल्पी", "ଧାତୁ ଶିଳ୍ପୀ"),
      place: L("Dhenkanal, Odisha", "ढेंकानाल, ओडिशा", "ଢେଙ୍କାନାଳ, ଓଡ଼ିଶା"),
      story: L("Cast by the lost-wax method, so no two horses are ever the same.",
        "लुप्त-मोम विधि से ढाला गया, इसलिए कोई दो घोड़े कभी एक जैसे नहीं।",
        "ମହମ ପଦ୍ଧତିରେ ଢଳା, ତେଣୁ କୌଣସି ଦୁଇଟି ଘୋଡ଼ା କେବେ ଏକା ନୁହେଁ।"),
      concept: L("Four thousand years of metal craft in your hand.", "चार हज़ार साल की धातु कला आपके हाथ में।", "ଚାରି ହଜାର ବର୍ଷର ଧାତୁ କଳା ଆପଣଙ୍କ ହାତରେ।"),
      why: L("The mould breaks every time; the craft must not.", "साँचा हर बार टूटता है; कला नहीं टूटनी चाहिए।", "ଛାଞ୍ଚ ପ୍ରତିଥର ଭାଙ୍ଗେ; କଳା ଭାଙ୍ଗିବା ଉଚିତ ନୁହେଁ।"),
      voices: [
        { r: 5, t: L("Heavy, honest and beautiful.", "भारी, सच्चा और सुंदर।", "ଭାରୀ, ସଚ୍ଚା ଓ ସୁନ୍ଦର।") },
        { r: 5, t: L("I could see it being made in the video.", "वीडियो में बनते हुए देख सका।", "ଭିଡିଓରେ ତିଆରି ହେବା ଦେଖିପାରିଲି।") }
      ],
      threads: [],
      future: [
        { src: "seller", t: L("A pair: horse and elephant", "जोड़ी: घोड़ा और हाथी", "ଯୋଡ଼ି: ଘୋଡ଼ା ଓ ହାତୀ") },
        { src: "us", t: L("A care card for keeping the shine", "चमक बनाए रखने का कार्ड", "ଚମକ ରଖିବା ପାଇଁ ଏକ କାର୍ଡ") }
      ]
    },
    {
      id: "soap", kind: "soap", hue: "#3f8a5c", price: 150, weight: 0.15, size: 1, sealed: true, year: 2026, homes: 210,
      name: L("Neem and turmeric soap", "नीम और हल्दी साबुन", "ନିମ୍ବ ଓ ହଳଦୀ ସାବୁନ"),
      maker: L("Nirmal", "निर्मल", "ନିର୍ମଳ"),
      place: L("Cuttack, Odisha", "कटक, ओडिशा", "କଟକ, ଓଡ଼ିଶା"),
      story: L("Cold-pressed oils, neem leaves and turmeric, cured for six weeks.",
        "ठंडे तेल, नीम की पत्तियाँ और हल्दी, छह हफ़्ते सुखाया गया।",
        "ଥଣ୍ଡା ପେଡ଼ା ତେଲ, ନିମ୍ବ ପତ୍ର ଓ ହଳଦୀ, ଛଅ ସପ୍ତାହ ଶୁଖାଯାଇଛି।"),
      concept: L("Clean skin without anything you cannot read.", "साफ़ त्वचा, बिना कुछ ऐसा जो आप पढ़ न सकें।", "ସଫା ଚର୍ମ, ପଢ଼ିନପାରିବା ଭଳି କିଛି ବିନା।"),
      why: L("My mother made it for us; now I make it for you.", "माँ हमारे लिए बनाती थीं; अब मैं आपके लिए बनाती हूँ।", "ମା' ଆମ ପାଇଁ ତିଆରି କରୁଥିଲେ; ଏବେ ମୁଁ ଆପଣଙ୍କ ପାଇଁ କରେ।"),
      voices: [
        { r: 5, t: L("Gentle on my son's skin.", "मेरे बेटे की त्वचा पर कोमल।", "ମୋ ପୁଅର ଚର୍ମରେ କୋମଳ।") },
        { r: 4, t: L("Smells of a garden.", "बगीचे जैसी खुशबू।", "ବଗିଚା ପରି ବାସ୍ନା।") }
      ],
      threads: [],
      future: [
        { src: "buyer", t: L("A pack of three", "तीन का पैक", "ତିନୋଟିର ପ୍ୟାକ୍") },
        { src: "seller", t: L("A paper wrap instead of plastic", "प्लास्टिक की जगह कागज़ का रैपर", "ପ୍ଲାଷ୍ଟିକ୍ ବଦଳରେ କାଗଜ ମୋଡ଼ା") }
      ]
    },
    {
      id: "tote", kind: "bag", hue: "#3a5a9a", price: 520, weight: 0.3, size: 1, sealed: false, year: 2025, homes: 58,
      name: L("Khadi tote bag", "खादी झोला", "ଖଦି ଝୋଲା"),
      maker: L("Charkha Kala", "चरखा कला", "ଚରଖା କଳା"),
      place: L("Bhubaneswar, Odisha", "भुवनेश्वर, ओडिशा", "ଭୁବନେଶ୍ୱର, ଓଡ଼ିଶା"),
      story: L("Hand-spun khadi, block printed and stitched with double seams.",
        "हाथ से कती खादी, ठप्पे की छपाई और दोहरी सिलाई।",
        "ହାତରେ କଟା ଖଦି, ଛାପା ଓ ଦୁଇ ଧାଡ଼ି ସିଲେଇ।"),
      concept: L("One bag that replaces a hundred plastic ones.", "एक झोला जो सौ प्लास्टिक थैलियों की जगह ले।", "ଗୋଟିଏ ଝୋଲା ଯାହା ଶହେ ପ୍ଲାଷ୍ଟିକ୍ ବ୍ୟାଗର ସ୍ଥାନ ନିଏ।"),
      why: L("Spinning gives our grandmothers work and pride.", "कताई से हमारी दादियों को काम और गर्व मिलता है।", "କଟାରୁ ଆମ ଜେଜେମାମାନଙ୍କୁ କାମ ଓ ଗର୍ବ ମିଳେ।"),
      voices: [
        { r: 5, t: L("Carries my whole market run.", "पूरा बाज़ार का सामान उठा लेता है।", "ପୂରା ବଜାର ଜିନିଷ ଧରିପାରେ।") },
        { r: 4, t: L("The print fades a little after washing.", "धोने के बाद छपाई थोड़ी फीकी।", "ଧୋଇବା ପରେ ଛାପା ଟିକେ ଫିକା।") }
      ],
      threads: [],
      future: [
        { src: "buyer", t: L("An inside pocket", "अंदर एक जेब", "ଭିତରେ ଗୋଟିଏ ପକେଟ୍") },
        { src: "us", t: L("Natural dyes that hold after washing", "धुलाई के बाद टिकने वाले प्राकृतिक रंग", "ଧୋଇଲା ପରେ ରହୁଥିବା ପ୍ରାକୃତିକ ରଙ୍ଗ") }
      ]
    }
  ];

  // Phase 2: what a buyer needs to order. Sellers and PIN codes are made up for the preview.
  // grams packed, dims [length, width, height] in cm, size 1 small to 4 bulky, sellerMonthly = sales in the last month (sets the platform fee).
  const BUY = {
    pot: { seller: "matighar", sellerPin: "752055", sellerMonthly: 12000, grams: 3000, dims: [30, 30, 35], size: 3, fragile: true, keywords: "matka ghada mitti clay" },
    dupatta: { seller: "bunkardidi", sellerPin: "768028", sellerMonthly: 60000, grams: 300, dims: [30, 25, 3], size: 1, keywords: "odhni chunni sambalpuri" },
    patta: { seller: "raghurajpur", sellerPin: "752012", sellerMonthly: 8000, grams: 500, dims: [45, 30, 3], size: 2, keywords: "pattachitra painting chitra" },
    honey: { seller: "simlipalmadhu", sellerPin: "757001", sellerMonthly: 70000, grams: 700, dims: [10, 10, 15], size: 1, keywords: "shahad madhu mahu" },
    cookies: { seller: "koraputmillets", sellerPin: "764020", sellerMonthly: 9000, grams: 400, dims: [18, 12, 6], size: 1, stock: 4, keywords: "biscuit mandia ragi" },
    lamp: { seller: "kandhamalbamboo", sellerPin: "762001", sellerMonthly: 15000, grams: 800, dims: [25, 25, 30], size: 2, fragile: true, keywords: "baans bamboo light" },
    horse: { seller: "dhokrasathi", sellerPin: "759001", sellerMonthly: 30000, grams: 1200, dims: [20, 10, 18], size: 2, keywords: "dokra pital brass ghoda" },
    soap: { seller: "cuttacksabun", sellerPin: "753001", sellerMonthly: 520000, grams: 150, dims: [9, 6, 3], size: 1, keywords: "saboon sabun" },
    tote: { seller: "khadighar", sellerPin: "751001", sellerMonthly: 22000, grams: 300, dims: [35, 30, 2], size: 1, keywords: "jhola thaila bag" }
  };
  window.VV_PRODUCTS.forEach(p => Object.assign(p, { live: true }, BUY[p.id] || {}));
})();
