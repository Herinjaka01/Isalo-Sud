import pdgImg from "@/assets/message/Image2.jpg";
import signatureImg from "@/assets/message/Image1.png";
import { useLang } from "@/contexts/LanguageContext";
import { useState, useEffect, useRef } from "react";

const Projet = () => {
  const { t } = useLang();
  const [imgLoaded, setImgLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (imgRef.current?.complete) {
      setImgLoaded(true);
    }
  }, []);
  return (
    <div className="min-h-screen bg-[#00173A] text-white">
      <div className="flex flex-col lg:flex-row relative">
        {/* TEXT CONTENT */}
        <div className="lg:w-[60%] p-6 md:p-12 lg:p-20 z-10 flex flex-col justify-center space-y-4">
          <h1 className="font-display text-xl tracking-wider uppercase">{t.project.title}</h1>
          <p className="text-sm opacity-90">{t.project.date}</p>
          <h2 className="font-display text-lg mt-2">{t.project.subtitle}</h2>
          
          <p className="mt-4">{t.project.greeting}</p>
          
          <p>{t.project.p1}</p>
          <p>{t.project.p2}</p>
          
          <p>{t.project.goal_title}</p>
          <p>{t.project.goal_1}</p>
          <p>{t.project.goal_2}</p>
          
          <p>{t.project.history_1}</p>
          <p>{t.project.history_2}</p>
          
          <p>{t.project.obstacle_1}</p>
          <p>{t.project.obstacle_2}</p>
          <p>{t.project.obstacle_3}</p>
          <p>{t.project.obstacle_4}</p>
          
          <p>{t.project.conclusion_1}</p>
          <p className="font-bold">{t.project.conclusion_2}</p>
        </div>
        
        {/* IMAGE & SIGNATURE CONTAINER (Adapts automatically to Mobile/Desktop) */}
        <div className="w-full lg:w-[40%] relative min-h-[60vh] lg:min-h-screen">
          <div className="lg:sticky lg:top-0 lg:h-screen w-full h-full flex flex-col">
            {!imgLoaded && (
              <div className="absolute inset-0 z-10 bg-muted/20 animate-pulse"></div>
            )}
            <img 
              ref={imgRef}
              src={`/api/images/pdg?t=${Date.now()}`}
              onLoad={() => setImgLoaded(true)}
              onError={(e) => { 
                e.currentTarget.onerror = null; 
                e.currentTarget.src = pdgImg; 
                setImgLoaded(true);
              }}
              alt={t.project.pdg} 
              loading="eager"
              decoding="async"
              className={`absolute inset-0 w-full h-full object-cover lg:object-top transition-opacity duration-1000 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
            />
            {/* Gradient overlay to blend with left text section (Desktop only) */}
            <div className="hidden lg:block absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#00173A] to-transparent"></div>
            
            {/* Dark gradient for mobile readability */}
            <div className="lg:hidden absolute inset-0 bg-gradient-to-t from-[#00173A] via-transparent to-transparent"></div>
            
            {/* Signature Box positioned over the image */}
            <div className="relative mt-auto p-8 pt-64 lg:pt-8 flex flex-col items-center bg-gradient-to-t from-[#00173A] via-[#00173A]/80 lg:via-[#00173A]/50 to-transparent">
              <div className="text-3xl font-display mb-4 drop-shadow-md text-center w-full">
                {t.project.pdg}
              </div>
              <img 
                src={`/api/images/signature?t=${Date.now()}`}
                onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = signatureImg; }}
                alt="Signature" 
                loading="lazy"
                decoding="async"
                className="h-24 lg:h-32 object-contain mb-4 invert" 
              />
              <div className="text-xl lg:text-2xl font-display drop-shadow-md text-center">
                {t.project.name}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Projet;
