(() => {
  const URL = "https://iybwlbehonqjohkhrbee.supabase.co";
  const KEY = "sb_publishable__IsOSfQoWGuQtdlP-F-xdA_pMzRkEL4";
  const client = window.supabase.createClient(URL, KEY);
  const $ = id => document.getElementById(id);
  const feed=$("communityChatFeed"), form=$("communityChatForm"), input=$("communityChatInput");
  if(!feed||!form||!input)return;
  let currentUser=null, channel=null, lastSentAt=0, typingTimer=null, typingActive=false;
  let lastReadAt=0, unreadIds=new Set(), onlineUsers=new Map(), typingUsers=new Map(), typingTimers=new Map();
  const readKey=()=>currentUser?"ohn-chat-last-read-"+currentUser.id:null;
  const copy={
    om:{heading:"Marii Miseensotaa",subheading:"Miseensota Oromo Health waliin yeroo dhugaa keessatti haasa'i.",chatTitle:"💬 Marii Hawaasaa",loginPrompt:"Marii keessatti hirmaachuuf jalqaba account kee seeni ykn account haaraa uumi.",note:"Maqaa account kee qofatu mul'ata. Odeeffannoo dhuunfaa ykn iccitii fayyaa nama biraa hin qoodin.",loading:"Ergaawwan marii fe'aa jira...",login:"Marii keessatti hirmaachuuf account kee seeni.",send:"Ergi",placeholder:"Ergaa kee barreessi...",empty:"Marii jalqabaa ta'i — ergaa kee barreessi!",failed:"Ergaa erguun hin milkoofne. Irra deebi'i.",ready:"Miseensota waliin yeroo dhugaa keessatti mari'adhu.",online:"online",offline:"Walqunnamtiin citeera",sending:"Ergaa ergaa jira...",limit:"Ergaa itti aanu erguuf xiqqoo eegi.",max:"Ergaan qubee 1000 ol ta'uu hin qabu.",sent:"Ergaan ergameera.",signIn:"Seeni / Galmaa'i",members:"Miseensota qofa",typing:"barreessaa jira...",new:"haaraa",people:"miseensa online",voiceCall:"📞 Bilbila Sagalee",videoCall:"📹 Bilbila Viidiyoo",callHelp:"Waamichi Jitsi Meet irratti banama; linkiin waamichaa marii kana keessatti miseensotaaf qoodama.",voiceInvite:"📞 Waamichi sagalee Oromo Health. Seenuuf linkii kana cuqaasi:",videoInvite:"📹 Waamichi viidiyoo Oromo Health. Seenuuf linkii kana cuqaasi:",joinCall:"Waamicha seeni",callStarted:"Linkiin waamichaa marii keessatti qoodameera.",enableAlerts:"🔔 Beeksisa waamichaa banuu",alertsOn:"Beeksisni waamichaa banameera.",alertsOff:"Beeksisni waamichaa cufameera.",alertsDenied:"Beeksisni browser irraa dhorkameera. Settings browser keessatti hayyami.",alertsUnsupported:"Browser kun beeksisa notification hin deeggaru.",incomingVoice:"Waamichi sagalee haaraan jira.",incomingVideo:"Waamichi viidiyoo haaraan jira."},
    en:{heading:"Members Live Chat",subheading:"Talk with Oromo Health members in real time.",chatTitle:"💬 Community Chat",loginPrompt:"Sign in or create an account to join the conversation.",note:"Only your account name is shown. Do not share private information or another person's confidential health information.",loading:"Loading chat messages...",login:"Sign in to your account to join the conversation.",send:"Send",placeholder:"Write your message...",empty:"Start the conversation — send the first message!",failed:"Could not send your message. Please try again.",ready:"Chat with members in real time.",online:"online",offline:"Connection interrupted",sending:"Sending...",limit:"Please wait a moment before sending another message.",max:"Messages must be 1,000 characters or fewer.",sent:"Message sent.",signIn:"Sign in / Register",members:"Members only",typing:"is typing...",new:"new",people:"members online",voiceCall:"📞 Voice Call",videoCall:"📹 Video Call",callHelp:"The call opens in Jitsi Meet; its invite link is shared with members in this chat.",voiceInvite:"📞 Oromo Health voice call. Tap this link to join:",videoInvite:"📹 Oromo Health video call. Tap this link to join:",joinCall:"Join call",callStarted:"The call invitation has been shared in the chat.",enableAlerts:"🔔 Enable call alerts",alertsOn:"Call alerts are enabled.",alertsOff:"Call alerts are turned off.",alertsDenied:"Browser notifications are blocked. Allow them in browser site settings.",alertsUnsupported:"This browser does not support notifications.",incomingVoice:"New voice call invitation.",incomingVideo:"New video call invitation."},
    am:{heading:"የአባላት ቀጥታ ውይይት",subheading:"ከOromo Health አባላት ጋር በቀጥታ ይወያዩ።",chatTitle:"💬 የማህበረሰብ ውይይት",loginPrompt:"ውይይቱን ለመቀላቀል ይግቡ ወይም አዲስ መለያ ይፍጠሩ።",note:"የመለያዎ ስም ብቻ ይታያል። የግል መረጃ ወይም የሌላ ሰው ሚስጥራዊ የጤና መረጃ አያጋሩ።",loading:"የውይይት መልዕክቶችን በመጫን ላይ...",login:"ውይይቱን ለመቀላቀል ወደ መለያዎ ይግቡ።",send:"ላክ",placeholder:"መልዕክትዎን ይጻፉ...",empty:"ውይይቱን ይጀምሩ — የመጀመሪያውን መልዕክት ይላኩ!",failed:"መልዕክቱን መላክ አልተቻለም። እንደገና ይሞክሩ።",ready:"ከአባላት ጋር በቀጥታ ይወያዩ።",online:"በመስመር ላይ",offline:"ግንኙነቱ ተቋርጧል",sending:"በመላክ ላይ...",limit:"ሌላ መልዕክት ከመላክዎ በፊት ትንሽ ይጠብቁ።",max:"መልዕክቱ ከ1,000 ቁምፊዎች መብለጥ የለበትም።",sent:"መልዕክቱ ተልኳል።",signIn:"ግባ / ተመዝገብ",members:"ለአባላት ብቻ",typing:"እየጻፈ ነው...",new:"አዲስ",people:"አባላት በመስመር ላይ",voiceCall:"📞 የድምፅ ጥሪ",videoCall:"📹 የቪዲዮ ጥሪ",callHelp:"ጥሪው በJitsi Meet ይከፈታል፤ የመጋበዣ አገናኙ በዚህ ውይይት ውስጥ ለአባላት ይጋራል።",voiceInvite:"📞 የOromo Health የድምፅ ጥሪ። ለመቀላቀል ይህን አገናኝ ይጫኑ:",videoInvite:"📹 የOromo Health የቪዲዮ ጥሪ። ለመቀላቀል ይህን አገናኝ ይጫኑ:",joinCall:"ጥሪውን ይቀላቀሉ",callStarted:"የጥሪ ግብዣው በውይይቱ ተጋርቷል.",enableAlerts:"🔔 የጥሪ ማሳወቂያዎችን አንቃ",alertsOn:"የጥሪ ማሳወቂያዎች ተነቅተዋል።",alertsOff:"የጥሪ ማሳወቂያዎች ጠፍተዋል።",alertsDenied:"የአሳሽ ማሳወቂያዎች ታግደዋል። በአሳሹ Settings ውስጥ ፍቀዱ።",alertsUnsupported:"ይህ አሳሽ ማሳወቂያዎችን አይደግፍም።",incomingVoice:"አዲስ የድምፅ ጥሪ ግብዣ።",incomingVideo:"አዲስ የቪዲዮ ጥሪ ግብዣ።"}
  };
  const lang=()=>copy[document.documentElement.lang]||copy.om;
  function setStatus(message,isError=false){const el=$("communityChatStatus");if(el){el.textContent=message;el.classList.toggle("chat-error",isError);}}
  function updateLabels(){const t=lang();$("communityChatHeading").textContent=t.heading;$("communityChatSubheading").textContent=t.subheading;$("communityChatTitle").textContent=t.chatTitle;$("communityChatLoginPrompt").textContent=t.loginPrompt;$("communityChatNote").textContent=t.note;$("communityChatLoginLink").textContent=t.signIn;$("communityChatMembers").textContent=t.members;input.placeholder=t.placeholder;$("communityChatSend").textContent=t.send;const voice=$("communityVoiceCall");const video=$("communityVideoCall");const callHelp=$("communityCallHelp");if(voice)voice.textContent=t.voiceCall;if(video)video.textContent=t.videoCall;if(callHelp)callHelp.textContent=t.callHelp;const alertButton=$("communityCallAlerts");if(alertButton)updateCallAlertsButton();const empty=$("communityChatEmpty");if(empty)empty.textContent=t.empty;renderOnline();renderTyping();renderUnread();}
  const alertsKey=()=>currentUser?"ohn-community-call-alerts-"+currentUser.id:null;
  function alertsAreEnabled(){try{return !!currentUser&&localStorage.getItem(alertsKey())==="1";}catch(e){return false;}}
  function updateCallAlertsButton(){const button=$("communityCallAlerts");if(!button)return;const enabled=alertsAreEnabled()&&("Notification" in window)&&Notification.permission==="granted";button.textContent=enabled?(document.documentElement.lang==="en"?"🔔 Call alerts on":document.documentElement.lang==="am"?"🔔 ማሳወቂያዎች በርተዋል":"🔔 Beeksisni banameera"):lang().enableAlerts;button.setAttribute("aria-pressed",String(enabled));button.classList.toggle("is-enabled",enabled);}
  function ensureCallAlertsButton(){const calls=$("communityChatCalls");if(!calls||$("communityCallAlerts"))return;const button=document.createElement("button");button.type="button";button.id="communityCallAlerts";button.className="community-call-button alerts";button.addEventListener("click",async()=>{if(!("Notification" in window)){setStatus(lang().alertsUnsupported,true);return;}try{let permission=Notification.permission;if(permission==="default")permission=await Notification.requestPermission();if(permission!=="granted"){setStatus(lang().alertsDenied,true);updateCallAlertsButton();return;}if(alertsAreEnabled()){try{localStorage.removeItem(alertsKey());}catch(e){}setStatus(lang().alertsOff);}else{try{localStorage.setItem(alertsKey(),"1");}catch(e){}setStatus(lang().alertsOn);}updateCallAlertsButton();}catch(error){setStatus(lang().alertsDenied,true);}});calls.append(button);updateCallAlertsButton();}
  function notifyIncomingCall(row){if(!row||row.sender_id===currentUser?.id||!document.hidden||!alertsAreEnabled()||!("Notification" in window)||Notification.permission!=="granted")return;const message=String(row.message||"");if(!message.includes("https://meet.jit.si/"))return;const isVideo=message.includes("📹");try{const notice=new Notification("OROMO HEALTH",{body:(row.sender_name?row.sender_name+": ":"")+(isVideo?lang().incomingVideo:lang().incomingVoice),tag:"ohn-call-"+row.id,renotify:false});notice.onclick=()=>{window.focus();notice.close();};}catch(error){console.warn("OHN call notification failed:",error);}}
  function nearBottom(){return feed.scrollHeight-feed.scrollTop-feed.clientHeight<55;}
  function renderUnread(){const badge=$("communityChatUnread");if(!badge)return;badge.hidden=unreadIds.size===0;badge.textContent=unreadIds.size+" "+lang().new;}
  function markRead(){if(!currentUser||document.hidden||!nearBottom())return;unreadIds.clear();lastReadAt=Date.now();try{localStorage.setItem(readKey(),String(lastReadAt));}catch(e){}renderUnread();}
  function renderOnline(){const el=$("communityChatOnline");if(el)el.textContent="● "+onlineUsers.size+" "+lang().people;}
  function renderTyping(){const el=$("communityChatTyping");if(!el)return;const names=[...typingUsers.values()];el.hidden=names.length===0;el.textContent=names.length?(names.length===1?names[0]+" "+lang().typing:names.length+" "+lang().people+" "+lang().typing):"";}
  function renderMessage(row){
    if(!row||feed.querySelector('[data-message-id="'+CSS.escape(row.id)+'"]'))return;
    const empty=$("communityChatEmpty");if(empty)empty.remove();
    const item=document.createElement("article");item.className="community-chat-message"+(currentUser&&row.sender_id===currentUser.id?" own":"");item.dataset.messageId=row.id;
    const meta=document.createElement("div");meta.className="community-chat-meta";
    const name=document.createElement("strong");name.textContent=row.sender_name||"Member";
    const time=document.createElement("time");time.dateTime=row.created_at;time.textContent=new Date(row.created_at).toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"});
    meta.append(name,time);
    const body=document.createElement("p");
    const callLink=String(row.message||"").match(/https:\/\/meet\.jit\.si\/[A-Za-z0-9_-]+(?:#[^\s]*)?/);
    if(callLink){
      const before=String(row.message).slice(0,callLink.index).trim();
      if(before)body.append(document.createTextNode(before+" "));
      const link=document.createElement("a");link.href=callLink[0];link.target="_blank";link.rel="noopener noreferrer";link.textContent=lang().joinCall;body.append(link);
    }else body.textContent=row.message;
    item.append(meta,body);feed.append(item);
    if(currentUser&&row.sender_id!==currentUser.id&&(document.hidden||!nearBottom())){unreadIds.add(row.id);renderUnread();}
  }
  async function loadMessages(){
    feed.replaceChildren();setStatus(lang().loading);
    const {data,error}=await client.from("community_chat_messages").select("id,sender_id,sender_name,message,created_at").order("created_at",{ascending:false}).limit(60);
    if(error){setStatus("Chat: "+error.message,true);return;}
    let saved=0;try{saved=Number(localStorage.getItem(readKey())||0);}catch(e){}
    lastReadAt=saved;unreadIds.clear();
    if(!data||!data.length){const p=document.createElement("p");p.id="communityChatEmpty";p.className="community-chat-empty";p.textContent=lang().empty;feed.append(p);}
    else {
      data.reverse().forEach(row=>{renderMessage(row);if(row.sender_id!==currentUser.id&&new Date(row.created_at).getTime()>saved)unreadIds.add(row.id);});
    }
    renderUnread();feed.scrollTop=feed.scrollHeight;markRead();setStatus(lang().ready);
  }
  async function setup(sessionOverride){
    const session=sessionOverride===undefined?(await client.auth.getSession()).data.session:sessionOverride;
    currentUser=session?.user||null;
    const loginBox=$("communityChatLogin"),composer=$("communityChatForm");
    if(channel){await client.removeChannel(channel);channel=null;}
    onlineUsers.clear();typingUsers.clear();typingTimers.forEach(timer=>clearTimeout(timer));typingTimers.clear();renderOnline();renderTyping();
    if(!currentUser){feed.replaceChildren();loginBox.hidden=false;composer.hidden=true;const calls=$("communityChatCalls");if(calls)calls.hidden=true;setStatus(lang().login);return;}
    loginBox.hidden=true;composer.hidden=false;
    const calls=$("communityChatCalls");if(calls)calls.hidden=false;ensureCallAlertsButton();
    await loadMessages();
    channel=client.channel("ohn-community-chat",{config:{presence:{key:currentUser.id},broadcast:{self:false}}})
      .on("postgres_changes",{event:"INSERT",schema:"public",table:"community_chat_messages"},payload=>{
        const atBottom=nearBottom();notifyIncomingCall(payload.new);renderMessage(payload.new);if(atBottom&&!document.hidden){feed.scrollTop=feed.scrollHeight;markRead();}
      })
      .on("presence",{event:"sync"},()=>{onlineUsers.clear();const state=channel.presenceState();Object.entries(state).forEach(([key,entries])=>{if(entries&&entries.length)onlineUsers.set(key,entries[0].name||"Member");});renderOnline();})
      .on("broadcast",{event:"typing"},({payload})=>{if(!payload||!payload.userId||payload.userId===currentUser.id)return;const userId=payload.userId;typingUsers.set(userId,payload.name||"Member");const oldTimer=typingTimers.get(userId);if(oldTimer)clearTimeout(oldTimer);const timer=setTimeout(()=>{typingUsers.delete(userId);typingTimers.delete(userId);renderTyping();},3000);typingTimers.set(userId,timer);renderTyping();})
      .subscribe(async status=>{
        const live=$("communityChatLive");
        if(live){live.textContent=status==="SUBSCRIBED"?lang().online:"Offline";live.classList.toggle("is-offline",status!=="SUBSCRIBED");}
        if(status==="SUBSCRIBED"){await channel.track({user_id:currentUser.id,name:currentUser.user_metadata?.full_name||currentUser.email?.split("@")[0]||"Member",online_at:new Date().toISOString()});renderOnline();}
      });
  }
  function sendTyping(){
    if(!channel||!currentUser||typingActive)return;
    typingActive=true;channel.send({type:"broadcast",event:"typing",payload:{userId:currentUser.id,name:currentUser.user_metadata?.full_name||currentUser.email?.split("@")[0]||"Member"}});
    clearTimeout(typingTimer);typingTimer=setTimeout(()=>{typingActive=false;},1800);
  }
  input.addEventListener("input",sendTyping);
  feed.addEventListener("scroll",markRead);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)markRead();});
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
    if(sentRow){renderMessage(sentRow);feed.scrollTop=feed.scrollHeight;markRead();}
    input.value="";setStatus(lang().sent);
  });

  async function startCommunityCall(mode){
    if(!currentUser){setStatus(lang().login,true);return;}
    const randomBytes=new Uint8Array(18);
    if(window.crypto&&window.crypto.getRandomValues)window.crypto.getRandomValues(randomBytes);
    else for(let i=0;i<randomBytes.length;i++)randomBytes[i]=Math.floor(Math.random()*256);
    const room="OromoHealth-"+Array.from(randomBytes,b=>b.toString(16).padStart(2,"0")).join("");
    const videoMuted=mode==="voice";
    const url="https://meet.jit.si/"+room+"#config.startWithVideoMuted="+videoMuted+"&config.startWithAudioMuted=false&config.prejoinPageEnabled=true";
    const callWindow=window.open(url,"_blank");
    if(!callWindow){setStatus("Browser popup blocked the call. Allow popups and try again.",true);return;}
    callWindow.opener=null;
    const t=lang();
    const invite=(mode==="voice"?t.voiceInvite:t.videoInvite)+"\n"+url;
    const {data:inviteRow,error}=await client.from("community_chat_messages").insert({sender_id:currentUser.id,message:invite}).select("id,sender_id,sender_name,message,created_at").single();
    if(error){
      setStatus("Call opened, but the invite could not be shared: "+error.message,true);
      try{await navigator.clipboard.writeText(url);}catch(e){}
      return;
    }
    if(inviteRow){renderMessage(inviteRow);feed.scrollTop=feed.scrollHeight;markRead();}
    setStatus(t.callStarted);
  }
  $("communityVoiceCall")?.addEventListener("click",()=>startCommunityCall("voice"));
  $("communityVideoCall")?.addEventListener("click",()=>startCommunityCall("video"));
  client.auth.onAuthStateChange((event,session)=>{if(event==="SIGNED_IN"||event==="SIGNED_OUT")setTimeout(()=>setup(session),0);});
  document.addEventListener("oh-language-changed",()=>{updateLabels();if(currentUser)loadMessages();else setStatus(lang().login);});
  updateLabels();setup();
})();