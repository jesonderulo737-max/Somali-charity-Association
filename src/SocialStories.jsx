import React from 'react';
export const facebook='https://www.facebook.com/somali.charity1/';
export const youtube='https://www.youtube.com/@AliKhadaab1/videos';
export const visitAddress = 'Ceelasha biyaha, Qoor suul';
export function Contact({page=false}){const Heading=page?'h1':'h2';return <section className="section contact" id="contact"><div><span className="eyebrow">URURKA SAMAFALKA SOOMAALIYEED</span><Heading>La xiriir SCO</Heading><p lang="en">Based in Mogadishu</p></div><div className="contact-details"><div><span lang="en">Visit Us</span><strong>{visitAddress}</strong></div><div><span>Iimayl</span><a href="mailto:info@charity.so">info@charity.so</a></div><div><span>Taleefan</span><a href="tel:+252616666744">61 6666744</a></div><div><span>Goobaha aan ka hawlgalno</span><strong>Muqdisho · Boosaaso · Hargeysa</strong></div><p><a href={facebook+'about'} target="_blank" rel="noopener noreferrer">Ka eeg xogta xiriirka Facebook →</a></p></div></section>}
export function SocialLinks(){return <><a href={facebook} target="_blank" rel="noopener noreferrer">Facebook</a><a href={youtube} target="_blank" rel="noopener noreferrer">YouTube</a><a href="/xiriir">Nala soo xiriir</a></>}
