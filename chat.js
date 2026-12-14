(() => {
  const URL = "https://iybwlbehonqjohkhrbee.supabase.co";
  const KEY = "sb_publishable__IsOSfQoWGuQtdlP-F-xdA_pMzRkEL4";
  const client = window.supabase.createClient(URL, KEY);
  const $ = id => document.getElementById(id);
  const feed=$("communityChatFeed"), form=$("communityChatForm"), input=$("communityChatInput");
  if(!feed||!form||!input)return;
  let currentUser=null, channel=null, lastSentAt=0;
  const copy={
    om:{heading:"Marii Miseensotaa",subheading:"Miseensota Oromo Health waliin yeroo dhugaa keessatti haasa'i.",chatTitle:"💬 Marii Hawaasaa",loginPrompt:"Marii keessatti hirmaachuuf jalqaba account kee seeni ykn account haaraa uumi.",note:"Maqaa account kee qofatu mul'ata. Odeeffannoo dhuunfaa ykn iccitii fayyaa nama biraa hin qoodin.",loading:"Ergaawwan marii fe'aa jira...",login:"Marii keessatti hirmaachuuf account kee seeni.",send:"Ergi",placeholder:"Ergaa kee barreessi...",empty:"Marii jalqabaa ta'i — ergaa kee barreessi!",failed:"Ergaa erguun hin milkoofne. Irra deebi'i.",ready:"Miseensota waliin yeroo dhugaa keessatti mari'adhu.",online:"Live",offline:"Walqunnamtiin citeera",sending:"Ergaa ergaa jira...",limit:"Ergaa itti aanu erguuf xiqqoo eegi.",max:"Ergaan qubee 1000 ol ta'uu hin qabu.",sent:"Ergaan ergameera.",signIn:"Seeni / Galmaa'i",members:"Miseensota qofa",date:""},
    en:{heading:"Members Live Chat",subheading:"Talk with Oromo Health members in real time.",chatTitle:"💬 Community Chat",loginPrompt:"Sign in or create an account to join the conversation.",note:"Only your account name is shown. Do not share private information or another person's confidential health information.",loading:"Loading chat messages...",login:"Sign in to your account to join the conversation.",send:"Send",placeholder:"Write your message...",empty:"Start the conversation — send the first message!",failed:"Could not send your message. Please try again.",ready:"Chat with members in real time.",online:"Live",offline:"Connection interrupted",sending:"Sending...",limit:"Please wait a moment before sending another message.",max:"Messages must be 1,000 characters or fewer.",sent:"Message sent.",signIn:"Sign in / Register",members:"Members only",date:""},
    am:{heading:"የአባላት ቀጥታ ውይይት",subheading:"ከOromo Health አባላት ጋር በቀጥታ ይወያዩ።",chatTitle:"💬 የማህበረሰብ ውይይት",loginPrompt:"ውይይቱን ለመቀላቀል ይግቡ ወይም አዲስ መለያ ይፍጠሩ።",note:"የመለያዎ ስም ብቻ ይታያል። የግል መረጃ ወይም የሌላ ሰው ሚስጥራዊ የጤና መረጃ አያጋሩ።",loading:"የውይይት መልዕክቶችን በመጫን ላይ...",login:"ውይይቱን ለመቀላቀል ወደ መለያዎ ይግቡ።",send:"ላክ",placeholder:"መልዕክትዎን ይጻፉ...",empty:"ውይይቱን ይጀምሩ — የመጀመሪያውን መልዕክት ይላኩ!",failed:"መልዕክቱን መላክ አልተቻለም። እንደገና ይሞክሩ።",ready:"ከአባላት ጋር በቀጥታ ይወያዩ።",online:"ቀጥታ",offline:"ግንኙነቱ ተቋርጧል",sending:"በመላክ ላይ...",limit:"ሌላ መልዕክት ከመላክዎ በፊት ትንሽ ይጠብቁ።",max:"መልዕክቱ ከ1,000 ቁምፊዎች መብለጥ የለበትም።",sent:"መልዕክቱ ተልኳል።",signIn:"ግባ / ተመዝገብ",members:"ለአባላት ብቻ",date:""}
  };
  const lang=()=>copy[document.documentElement.lang]||copy.om;
  function setStatus(message,isError=false){const el=$("communityChatStatus");el.textContent=message;el.classList.toggle("chat-error",isError);}
  function updateLabels(){const t=lang();$("communityChatHeading").textContent=t.heading;$("communityChatSubheading").textContent=t.subheading;$("communityChatTitle").textContent=t.chatTitle;$("communityChatLoginPrompt").textContent=t.loginPrompt;$("communityChatNote").textContent=t.note;$("communityChatLoginLink").textContent=t.signIn;$("communityChatMembers").textContent=t.members;input.placeholder=t.placeholder;$("communityChatSend").textContent=t.send;const empty=$("communityChatEmpty");if(empty)empty.textContent=t.empty;}
  function renderMessage(row){
    if(!row||feed.querySelector('[data-message-id="'+CSS.escape(row.id)+'"]'))return;
    const empty=$("communityChatEmpty");if(empty)empty.remove();
    const item=document.createElement("article");item.className="community-chat-message"+(currentUser&&row.sender_id===currentUser.id?" own":"");item.dataset.messageId=row.id;
    const meta=document.createElement("div");meta.className="community-chat-meta";
    const name=document.createElement("strong");name.textContent=row.sender_name||"Member";
    const time=document.createElement("time");time.dateTime=row.created_at;time.textContent=new Date(row.created_at).toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"});
    meta.append(name,time);
    const body=document.createElement("p");body.textContent=row.message;
    item.append(meta,body);feed.append(item);
  }
  async function loadMessages(){
    feed.replaceChildren();setStatus(lang().loading);
    const {data,error}=await client.from("community_chat_messages").select("id,sender_id,sender_name,message,created_at").order("created_at",{ascending:false}).limit(60);
    if(error){setStatus("Chat: "+error.message,true);return;}
    if(!data||!data.length){const p=document.createElement("p");p.id="communityChatEmpty";p.className="community-chat-empty";p.textContent=lang().empty;feed.append(p);}
    else data.reverse().forEach(renderMessage);
    feed.scrollTop=feed.scrollHeight;setStatus(lang().ready);
  }
  async function setup(sessionOverride){
    const session=sessionOverride===undefined?(await client.auth.getSession()).data.session:sessionOverride;
    currentUser=session?.user||null;
    const loginBox=$("communityChatLogin"),composer=$("communityChatComposer");
    if(!currentUser){
      if(channel){await client.removeChannel(channel);channel=null;}
      feed.replaceChildren();
      loginBox.hidden=false;composer.hidden=true;setStatus(lang().login);
      return;
    }
    loginBox.hidden=true;composer.hidden=false;
    await loadMessages();
    if(channel)await client.removeChannel(channel);
    channel=client.channel("ohn-community-chat")
      .on("postgres_changes",{event:"INSERT",schema:"public",table:"community_chat_messages"},payload=>{
        renderMessage(payload.new);feed.scrollTop=feed.scrollHeight;
      }).subscribe(status=>{
        const live=$("communityChatLive");
        if(live){live.textContent=status==="SUBSCRIBED"?lang().online:lang().offline;live.classList.toggle("is-offline",status!=="SUBSCRIBED");}
      });
  }
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    if(!currentUser){setStatus(lang().login,true);return;}
    const message=input.value.trim();if(!message)return;
    if(message.length>1000){setStatus(lang().max,true);return;}
    if(Date.now()-lastSentAt<1200){setStatus(lang().limit,true);return;}
    lastSentAt=Date.now();
    const send=$("communityChatSend");send.disabled=true;send.textContent=lang().sending;
    const {data:sentRow,error}=await client.from("community_chat_messages").insert({sender_id:currentUser.id,message}).select("id,sender_id,sender_name,message,created_at").single();
    send.disabled=false;send.textContent=lang().send;
    if(error){setStatus(lang().failed+" "+error.message,true);return;}
    if(sentRow){renderMessage(sentRow);feed.scrollTop=feed.scrollHeight;}
    input.value="";setStatus(lang().sent);
  });
  $("communityChatLoginLink").addEventListener("click",()=>{});
  client.auth.onAuthStateChange((event,session)=>{
    if(event==="SIGNED_IN"||event==="SIGNED_OUT"){
      // Defer Supabase work until the auth callback releases its internal lock.
      setTimeout(()=>setup(session),0);
    }
  });
  document.addEventListener("oh-language-changed",()=>{updateLabels();if(currentUser)loadMessages();else setStatus(lang().login);});
  updateLabels();
  setup();
})();