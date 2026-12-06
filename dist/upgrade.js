/* Converts content saved by older versions (payments, tools) into the new editable lists.
   Used by both the public site and the admin panel, before defaults are merged in. */
export function upgradeContent(raw) {
  if (!raw || typeof raw !== 'object') return raw;
  const c = structuredClone(raw), e = c.extras;
  if (!e) return c;
  if (!e.payMethods && e.payments?.items) {
    const colors = {bkash:'#e2136e', nagad:'#f7941d', paypal:'#0a74e6', payoneer:'#ff4800'};
    const p = c.payment || {};
    e.payMethods = e.payments.items.map(name => {
      const k = String(name).toLowerCase().replace(/\s/g, '');
      const pay = k === 'payoneer';
      return {name, type:'', account: pay && p.showPayoneerEmail ? p.payoneerEmail || '' : '', instructions:'',
        link: pay && p.enabled ? p.payoneerPaymentUrl || p.checkoutUrl || '' : '', logoUrl:'', color: colors[k] || '#8a8a96', enabled:true};
    });
    e.paySettings = {enabled: e.payments.enabled !== false};
  }
  if (e.tools?.items) e.tools.items = e.tools.items.map(t => typeof t === 'string' ? {name:t, note:TOOL_NOTES[t] || '', iconUrl:''} : t);
  if (e.tips?.items) e.tips.items = e.tips.items.map(t => typeof t === 'string' ? {text:t, detail:TIP_NOTES[t] || ''} : t);
  if (!e.whyCards && c.copy?.why1Title !== undefined) e.whyCards = [1, 2, 3].map(i => ({title:c.copy[`why${i}Title`] || '', text:c.copy[`why${i}Text`] || ''}));
  if (c.copy) [1, 2, 3].forEach(i => { delete c.copy[`why${i}Title`]; delete c.copy[`why${i}Text`]; });
  if (!(e.textRev >= 21)) {
    for (const [path, [before, after]] of Object.entries(TEXT_REV)) {
      const keys = path.split('.'), last = keys.pop(), node = keys.reduce((o, k) => o?.[k], c);
      if (node && JSON.stringify(node[last]) === JSON.stringify(before)) node[last] = after;
    }
    if (e.openForWork?.color === '#3b82f6') e.openForWork.color = '#22c55e';
    e.textRev = 21;
  }
  return c;
}
const TEXT_REV = {
 "extras.hero.byline": [
  "YouTube SEO & Digital Marketing Specialist",
  "YouTube SEO Specialist & Digital Marketer"
 ],
 "extras.hero.title": [
  "Get your videos found.",
  "Your content deserves"
 ],
 "extras.hero.titleAccent": [
  "Grow a channel that lasts.",
  "to be discovered."
 ],
 "extras.hero.lede": [
  "I help creators and businesses rank in search, earn more relevant views and build sustainable growth, using research-led YouTube SEO and organic marketing.",
  "I turn quiet channels into searchable, clickable and watchable ones. With keyword research, sharp packaging and honest analytics, your videos reach the people already looking for them."
 ],
 "extras.hero.points": [
  [
   "Organic methods only",
   "No bots or fake views",
   "Clear reporting"
  ],
  [
   "Search-first YouTube SEO",
   "100% organic, policy-safe growth",
   "Clear reports, no guesswork"
  ]
 ],
 "copy.homeServicesTitle": [
  "Everything your channel needs.",
  "Services built to grow your channel."
 ],
 "copy.homeServicesIntro": [
  "YouTube is my core. Social media services support it.",
  "From keyword research to promotion, every service has one goal: helping the right viewers find you."
 ],
 "copy.whyTitle": [
  "A clear strategy, genuine growth, and transparent communication",
  "Strategy you can see. Growth you can trust."
 ],
 "copy.whyIntro": [
  "YouTube is the primary focus. Every activity is tied to channel goals and relevant audience discovery.",
  "Every decision is backed by research and your own channel data, and explained in plain language."
 ],
 "home.aboutText": [
  "I’m a YouTube SEO & Digital Marketing Specialist focused on helping creators, businesses, and brands grow organically. My core work is YouTube SEO, channel growth, monetization preparation, and result-driven marketing strategies.",
  "I’m a YouTube SEO & Digital Marketing Specialist. I help creators, businesses and brands get found, earn the click and keep viewers watching, through research-led optimization and organic marketing that respects platform policies."
 ],
 "copy.ctaTitle": [
  "Ready to grow your YouTube channel?",
  "Let’s make your next video easier to find."
 ],
 "copy.ctaText": [
  "Tell me about your goals and let’s discuss a practical way forward.",
  "Share your channel link and goals. I’ll suggest a clear, practical next step."
 ]
};
export const TOOL_NOTES = {
  'Photoshop':'Thumbnail design and photo editing', 'Illustrator':'Logos, banners and vector graphics',
  'Canva':'Quick thumbnails and social posts', 'CapCut':'Shorts and short-form video editing',
  'Excel':'Keyword and performance sheets', 'Google Sheets':'Content calendar and shared reports',
  'VidIQ':'Keyword research and SEO scoring', 'TubeBuddy':'Tag research and video optimization',
  'YouTube Studio':'Analytics, CTR and audience retention', 'Google Analytics':'Traffic and referral tracking',
  'Google Trends':'Spotting rising search topics', 'Premiere Pro':'Long-form video editing',
  'After Effects':'Motion graphics and animation'
};

const TIP_NOTES = {"Put your main keyword in the first words of the title.": "Search and viewers both read the start of a title first.", "Design thumbnails that stay clear at a tiny size.": "Shrink it to phone size. If you cannot read it at a glance, simplify.", "Hook viewers in the first 5 seconds.": "Show the promise of the video before any long intro.", "Use a few relevant tags and focus more on title and thumbnail.": "Tags are a minor signal. Your title and thumbnail do the heavy lifting.", "Write the first two lines of your description for people and search.": "Say what the video covers in plain words, with your main phrase once.", "Check audience retention and fix the drop-off points.": "Find where viewers leave and tighten that part in the next video.", "Upload on a schedule your audience can rely on.": "A steady rhythm you can keep beats a burst you cannot.", "Study competitors' top videos, then make yours better.": "Note the topic, hook and thumbnail, then add something they missed.", "Use playlists to keep viewers watching your channel.": "Order videos so the next one is the natural thing to watch.", "Test new titles and thumbnails on videos that underperform.": "Change one thing at a time so you know what made the difference.", "Add end screens and cards to send viewers to your next video.": "Point to one closely related video, not a random one.", "Reply to early comments to build community and engagement.": "Early conversations show new viewers that someone is there."};
