// Simulator scripts. h = what is shown (Roman Hinglish), d = what the voice reads (Devanagari for natural Hindi),
// e = English meaning shown under it. Audio file: assets/sim/<scene>-<key>.m4a
const SIMS={
chai:{
  title:'Chai stall',place:'A roadside chai stall',who:'Raju bhaiya',role:'Stall owner',
  intro:'Order a chai at a busy roadside stall. Takes about two minutes.',
  turns:[
    {say:'One chai, please.',lines:{
      calm:[{k:'t1-calm-0',h:'Haan ji, boliye. Kya loge?',d:'हाँ जी, बोलिए। क्या लोगे?',e:'Yes, tell me. What will you have?'},
            {k:'t1-calm-1',h:'Aaiye, aaiye. Chai ya coffee?',d:'आइए, आइए। चाय या कॉफ़ी?',e:'Come, come. Tea or coffee?'}],
      normal:[{k:'t1-normal-0',h:'Haan, boliye?',d:'हाँ, बोलिए?',e:'Yes?'},
              {k:'t1-normal-1',h:'Haan bhai, kya chahiye?',d:'हाँ भाई, क्या चाहिए?',e:'Yes, what do you need?'}],
      rushed:[{k:'t1-rushed-0',h:'Haan, jaldi bolo, kya chahiye?',d:'हाँ, जल्दी बोलो, क्या चाहिए?',e:'Yes, quickly, what do you want?'},
              {k:'t1-rushed-1',h:'Next! Haan, bolo bolo.',d:'नेक्स्ट! हाँ, बोलो बोलो।',e:'Next! Go on, say it.'}]}},
    {say:'Less sugar, please.',lines:{
      calm:[{k:'t2-calm-0',h:'Theek hai. Sugar kitni? Kam ya normal?',d:'ठीक है। शुगर कितनी? कम या नॉर्मल?',e:'Okay. How much sugar? Less or normal?'},
            {k:'t2-calm-1',h:'Achha. Adrak wali ya masala?',d:'अच्छा। अदरक वाली या मसाला?',e:'Okay. Ginger or masala?'}],
      normal:[{k:'t2-normal-0',h:'Sugar kam ya normal?',d:'शुगर कम या नॉर्मल?',e:'Less sugar or normal?'},
              {k:'t2-normal-1',h:'Cutting ya full?',d:'कटिंग या फ़ुल?',e:'Half cup or full?'}],
      rushed:[{k:'t2-rushed-0',h:'Sugar? Jaldi bolo.',d:'शुगर? जल्दी बोलो।',e:'Sugar? Say it quickly.'},
              {k:'t2-rushed-1',h:'Cutting ya full? Haan?',d:'कटिंग या फ़ुल? हाँ?',e:'Half or full? Well?'}]}},
    {say:'No, just the chai. Thanks.',lines:{
      calm:[{k:'t3-calm-0',h:'Kuch khane ko? Bun maska, biscuit?',d:'कुछ खाने को? बन मस्का, बिस्किट?',e:'Anything to eat? Bun maska, biscuits?'},
            {k:'t3-calm-1',h:'Garam samosa bhi hai. Chahiye?',d:'गरम समोसा भी है। चाहिए?',e:'There’s hot samosa too. Want one?'}],
      normal:[{k:'t3-normal-0',h:'Aur kuch?',d:'और कुछ?',e:'Anything else?'},
              {k:'t3-normal-1',h:'Kuch khane ko?',d:'कुछ खाने को?',e:'Anything to eat?'}],
      rushed:[{k:'t3-rushed-0',h:'Aur kuch? Peeche log khade hain.',d:'और कुछ? पीछे लोग खड़े हैं।',e:'Anything else? People are waiting.'},
              {k:'t3-rushed-1',h:'Bas? Ya aur kuch?',d:'बस? या और कुछ?',e:'That’s it? Or more?'}]}},
    {say:'UPI, please.',lines:{
      calm:[{k:'t4-calm-0',h:'Bees rupaye hue. UPI ya cash, jo theek lage.',d:'बीस रुपये हुए। UPI या कैश, जो ठीक लगे।',e:'That’s twenty rupees. UPI or cash, whatever suits you.'},
            {k:'t4-calm-1',h:'Pachchis rupaye. Aaram se.',d:'पच्चीस रुपये। आराम से।',e:'Twenty-five rupees. No rush.'}],
      normal:[{k:'t4-normal-0',h:'Bees rupaye. UPI ya cash?',d:'बीस रुपये। UPI या कैश?',e:'Twenty rupees. UPI or cash?'},
              {k:'t4-normal-1',h:'Pachchis hue.',d:'पच्चीस हुए।',e:'That’s twenty-five.'}],
      rushed:[{k:'t4-rushed-0',h:'Bees. Jaldi, scan karo.',d:'बीस। जल्दी, स्कैन करो।',e:'Twenty. Quick, scan it.'},
              {k:'t4-rushed-1',h:'Pachchis. Chhutta hai?',d:'पच्चीस। छुट्टा है?',e:'Twenty-five. Got change?'}]}},
    {say:'Thank you!',last:true,lines:{
      calm:[{k:'t5-calm-0',h:'Ye lo. Dhyan se, garam hai. Phir aana.',d:'ये लो। ध्यान से, गरम है। फिर आना।',e:'Here you go. Careful, it’s hot. Come again.'}],
      normal:[{k:'t5-normal-0',h:'Ye lo.',d:'ये लो।',e:'Here you go.'}],
      rushed:[{k:'t5-rushed-0',h:'Ye lo. Next!',d:'ये लो। नेक्स्ट!',e:'Here. Next!'}]}}
  ],
  // the stall owner didn't catch it: you say it again
  repeat:[{k:'x-repeat-0',h:'Sorry, kya? Phir se bolo.',d:'सॉरी, क्या? फिर से बोलो।',e:'Sorry, what? Say it again.'},
          {k:'x-repeat-1',h:'Haan? Sunai nahi diya.',d:'हाँ? सुनाई नहीं दिया।',e:'Huh? I didn’t hear you.'}],
  // the stall owner finishes your sentence for you
  finish:[{k:'x-finish-0',h:'Masala chai? Haan haan, samajh gaya.',d:'मसाला चाय? हाँ हाँ, समझ गया।',e:'Masala chai? Yes, yes, got it.'}],
  // other customers in the queue
  queue:[{k:'q-0',v:'q1',h:'Bhaiya, ek cutting dena.',d:'भैया, एक कटिंग देना।',e:'Brother, one half-cup please.'},
         {k:'q-1',v:'q2',h:'Jaldi karo na, late ho raha hai.',d:'जल्दी करो ना, लेट हो रहा है।',e:'Hurry up, I’m getting late.'},
         {k:'q-2',v:'q1',h:'Arre, kitna time lagega?',d:'अरे, कितना टाइम लगेगा?',e:'How long will this take?'}]
}};

// Ways of handling a moment that are worth practising. Not fluency techniques: they target avoidance.
// Wording to be reviewed by a speech-language therapist before release.
const METHODS={
  word:{t:'Say the word you meant',why:'Swapping a feared word for an easier one avoids a stutter now, but keeps the fear of that word alive.',
        how:['Before the scene, pick the word you usually avoid.','When it comes, say that word, even if you stutter on it.','Notice what the other person actually does.']},
  all:{t:'Ask for exactly what you want',why:'Holding back keeps you safe for a second and costs you what you came for.',
        how:['Decide the one thing you want to say before you start.','Say all of it, even if it takes longer.','If you get stuck, pause and continue. Don’t drop the rest.']},
  pause:{t:'Pause, don’t rush',why:'Rushing to get it over with usually makes speaking feel harder, not easier.',
        how:['When it’s your turn, take one slow breath first.','Let a short silence happen. It feels longer to you than to them.','Then start your sentence.']},
  stay:{t:'Stay for one more line',why:'Leaving early teaches your brain the moment was dangerous. Staying a little longer teaches the opposite.',
        how:['Next time, when you want to leave, stay for just one more line.','Then decide again.','Each time, stay one line longer.']},
  vol:{t:'Stutter on purpose, once',why:'A stutter you choose takes away some of the fear of the ones you don’t.',
        how:['Pick an easy word, like “chai”.','Repeat its first sound on purpose: “ch-ch-chai”, calmly.','Notice that the conversation carries on.']},
  up:{t:'Turn up one dial',why:'You handled this level. A small step up keeps the practice useful.',
        how:['Next run, change just one setting: their pace, the queue, or the noise.','Keep everything else the same.','If it feels like too much, step back down. That’s allowed.']},
  card:{t:'Use your card',why:'Telling people you stutter often takes pressure off both of you.',
        how:['If they rush you, show your card or say “I stutter, give me a second.”','Then carry on with what you wanted to say.','Notice how they respond.']}
};
