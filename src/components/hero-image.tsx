const sizes='(max-width: 359px) calc(100vw - 28px), (max-width: 600px) calc(100vw - 40px), (max-width: 1100px) calc(100vw - 56px), (max-width: 1440px) calc(100vw - 80px), (max-width: 1699px) 1360px, 1420px';
const variants=(view:string,widths:number[])=>widths.map(w=>`/images/hero/rio-${view}-${w}.webp ${w}w`).join(', ');

export default function HeroImage(){
  return <div className="illustration hero-art" aria-hidden="true">
    <picture>
      <source media="(max-width: 800px)" srcSet={variants('mobile',[640,960,1280])} sizes={sizes}/>
      <img src="/images/hero/rio-desktop-1440.webp" srcSet={variants('desktop',[1024,1440,1920,2560])} sizes={sizes} alt="" width={1440} height={810} loading="eager" fetchPriority="high" decoding="async"/>
    </picture>
  </div>;
}
