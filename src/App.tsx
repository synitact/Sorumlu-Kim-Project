import {duplicate, vote} from './participation';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useRecords, complaint, proposal } from './records';
import { nearbyRoad, withMetrics } from './metrics';
import React, { useState, useEffect } from 'react';
import { 

  INITIAL_COMPLAINTS, 
  INITIAL_PROPOSALS, 
  AUTHORITIES_META,
} from './data/mockData';
import { 
  AuthorityCorrectionProposal, 
  AuthorityType, 
  Complaint, 
  StreetSegment, 
  ViewTab,
  PublicUtilityWork
} from './types';
import {LocalAdmin} from './components/LocalAdmin';
import { Navbar,Hub,services } from './components/Navbar';
import { InteractiveMap } from './components/InteractiveMap';
import { StreetDetailPanel } from './components/StreetDetailPanel';
import { ComplaintList } from './components/ComplaintList';
import { HeatmapView } from './components/HeatmapView';
import { PetitionGenerator } from './components/PetitionGenerator';
import { StatisticsDashboard } from './components/StatisticsDashboard';
import { CorrectionModal } from './components/CorrectionModal';
import { UtilityWorksView } from './components/UtilityWorksView';
import { UtilityWorkDetailModal } from './components/UtilityWorkDetailModal';
import { Onboarding } from './components/Onboarding';
import { PrivacyModal } from './components/PrivacyModal';
import { HowItWorks } from './components/HowItWorks';
import { fetchRoadAtLocation, fetchRoadByOsmWay, GeoPlace } from './services/roadService';
import { haptic } from './utils/haptics';
import { 
  Building2, 
  Layers, 
  ShieldAlert, 
  MapPin, 
  Navigation, 
  CheckSquare, 
  X, 
  FileText,
  AlertTriangle,
  Wrench
} from 'lucide-react';

export default function App() {
  // Navigation & View Tab
  const [issue,setIssue]=useState(-1);
  const [compose,setCompose]=useState(false);
  const [mode,setMode]=useState<'normal'|'authority'|'reports'>('normal');
  const [favorites,setFavorites]=useState<StreetSegment[]>(()=>{
    try {const a=JSON.parse(localStorage.getItem('sk_favorites')||'[]');return Array.isArray(a)?a.filter(x=>x?.id&&Array.isArray(x.center)&&Array.isArray(x.coordinates)):[]} catch{return []}
  });
  function toggleStar(street:StreetSegment){
    const a=favorites.some(s=>s.id===street.id)?favorites.filter(s=>s.id!==street.id):[street,...favorites];
    try{localStorage.setItem('sk_favorites',JSON.stringify(a));setFavorites(a)}catch{alert('Favori kaydedilemedi.')}
  }
  const go=(tab:ViewTab)=>{setCompose(false);setCurrentTab(tab)};
  const [currentTab, setCurrentTab] = useState<ViewTab>('harita');

  // Streets & Filter States
  const [roads, setStreets] = useState<StreetSegment[]>([]);
  const [selectedCity, setSelectedCity] = useState<string>('ALL');
  const [activeAuthorityFilter, setActiveAuthorityFilter] = useState<AuthorityType | 'ALL'>('ALL');
  const [selection, setSelectedStreet] = useState<StreetSegment | null>(null);
  const [multiSelectedStreets, setMultiSelectedStreets] = useState<StreetSegment[]>([]);
  const [isMultiSelectMode, setIsMultiSelectMode] = useState<boolean>(false);

  const [complaints, setComplaints, complaintsBlocked] = useRecords('sorumlu_kim_complaints', complaint, INITIAL_COMPLAINTS);
  const [proposals, setProposals, proposalsBlocked] = useRecords('sorumlu_kim_proposals', proposal, INITIAL_PROPOSALS);
  const streets = React.useMemo(() => withMetrics(roads, complaints, proposals), [roads, complaints, proposals]);
  const selectedStreet = streets.find(s => s.id === selection?.id) ?? selection;
  const utilityWorks = React.useMemo<PublicUtilityWork[]>(() => [], []);
  useEffect(() => {
    if (complaintsBlocked || proposalsBlocked) {
      alert('Bazı yerel kayıtlar okunamadı. Eski verilerin üzerine yazılmayacak. Tarayıcı verilerini silmeyin.');
    }
  }, [complaintsBlocked, proposalsBlocked]);

  // GPS Location & Pin States
  const [userGpsPos, setUserGpsPos] = useState<[number, number] | null>(null);
  const [isGpsLoading, setIsGpsLoading] = useState<boolean>(false);
  const [customPinPos, setCustomPinPos] = useState<[number, number] | null>(null);

  // Modals
  const [correctionModalStreet, setCorrectionModalStreet] = useState<StreetSegment | null>(null);
  const [selectedUtilityWorkModal, setSelectedUtilityWorkModal] = useState<PublicUtilityWork | null>(null);

  // Theme (day / night) with persistence
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return (localStorage.getItem('sorumlu_kim_theme') as 'light' | 'dark') || (window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
    } catch {
      return 'light';
    }
  });
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('sorumlu_kim_theme', theme);
    } catch {}
  }, [theme]);

  // Externally requested map focus (search / onboarding / GPS)
  const [focusLocation, setFocusLocation] = useState<[number, number] | null>(null);

  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showHelp, setShowHelp] = useState(false);


  // Center the map on a real location and snap to the road there
  const lookup = React.useRef(0);
  const changeCity = (city:string) => {
    lookup.current++;
    setSelectedCity(city);
    setSelectedStreet(null);
    setFocusLocation(null);
    setCustomPinPos(null);
    setUserGpsPos(null);
  };
  const handleFocusLocation = async (place: GeoPlace) => {
    setCurrentTab('harita');
    const request = ++lookup.current;
    setSelectedStreet(null);
    setSelectedCity('ALL');
    setActiveAuthorityFilter('ALL');
    setFocusLocation([place.lat, place.lng]);
    setCustomPinPos([place.lat, place.lng]);
    let street: StreetSegment | null = null;
    // For actual streets, pull the real OSM geometry + proper authority classification
    if (place.isRoad && place.osmType === 'way' && place.osmId) {
      street = await fetchRoadByOsmWay(place.osmId, place.province || 'Türkiye', place.district);
    }
    if (!street) street = await fetchRoadAtLocation(place.lat, place.lng);
    if (request !== lookup.current) return;
    if (street) {
      handleAddStreets([street]);
      setSelectedStreet(street);
    } else {
      alert('Yol geometrisi alınamadı. Bağlantınızı kontrol edip haritadan tekrar seçin.');
    }
  };

  // Filtered Streets according to city
  const filteredStreets = streets.filter((s) => {
    if (selectedCity !== 'ALL') {
      const matchCity = s.city.toLocaleLowerCase('tr') === selectedCity.toLocaleLowerCase('tr');
      // Also allow national highway corridors if looking across regions
      const isNationalHighway = s.authorityType === 'KGM' && s.roadType === 'otoyol';
      if (!matchCity && !isNationalHighway) return false;
    }
    return true;
  });

  // Dynamically add newly discovered / scanned roads from Overpass to the global list
  const handleAddStreets = (newStreets: StreetSegment[]) => {
    setStreets((prev) => {
      const byId = new Map(prev.map(s=>[s.id,s]));
      let changed = false;
      for (const road of newStreets) {
        const old = byId.get(road.id);
        if (!old || (old.district === 'İlçe belirsiz' && road.district !== 'İlçe belirsiz')) {
          byId.set(road.id,road);
          changed = true;
        }
      }
      return changed ? [...byId.values()] : prev;
    });
  };

  // GPS Handler
  const handleUseGps = () => {
    if (!navigator.geolocation) {
      alert('Tarayıcınız konum servisini desteklemiyor.');
      return;
    }
    setIsGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsGpsLoading(false);
        const { latitude, longitude } = pos.coords;
        setSelectedCity('ALL');
        setFocusLocation(null);
        setUserGpsPos([latitude, longitude]);
        setCustomPinPos([latitude, longitude]);
        setCurrentTab('harita');

        setSelectedStreet(nearbyRoad(streets,latitude,longitude));
      },
      () => {
        setIsGpsLoading(false);
        setUserGpsPos(null);
        setCustomPinPos(null);
        setSelectedStreet(null);
        alert('Konum alınamadı. Haritadan bir yol seçebilirsiniz.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Toggle multi-selection for a street
  const handleToggleMultiSelect = (street: StreetSegment) => {
    setMultiSelectedStreets((prev) => {
      const exists = prev.some((s) => s.id === street.id);
      if (exists) {
        return prev.filter((s) => s.id !== street.id);
      } else {
        return [...prev, street];
      }
    });
  };

  // Add new complaint
  const handleAddComplaint = (newComp: Complaint) => {
    if (complaints.some(c=>duplicate(c,newComp))) { alert("Bu bildirim zaten kayıtlı."); return false; }
    return setComplaints((prev) => [newComp, ...prev]);
  };

  // Vote complaint
  const handleVoteComplaint = (complaintId: string, type: 'up' | 'down') => {
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== complaintId) return c;
        const currentVote = c.userVoted;
        if (currentVote === type) {
          // Revert vote
          return {
            ...c,
            userVoted: undefined,
            upvotes: type === 'up' ? c.upvotes - 1 : c.upvotes,
            downvotes: type === 'down' ? c.downvotes - 1 : c.downvotes,
          };
        } else {
          return {
            ...c,
            userVoted: type,
            upvotes: type === 'up' ? c.upvotes + 1 : currentVote === 'up' ? c.upvotes - 1 : c.upvotes,
            downvotes: type === 'down' ? c.downvotes + 1 : currentVote === 'down' ? c.downvotes - 1 : c.downvotes,
          };
        }
      })
    );
  };

  // Add correction proposal
  const handleAddProposal = (newProp: AuthorityCorrectionProposal) => {
    if (proposals.some(p=>duplicate(p,newProp))) { alert("Bu öneri zaten kayıtlı."); return false; }
    return setProposals((prev) => [newProp, ...prev]);
  };

  // Vote on proposal
  const handleVoteProposal = (proposalId: string, isFor: boolean) => {
    setProposals((prev) =>
      prev.map((p) => {
        return p.id === proposalId ? vote(p,isFor) : p;
      })
    );
  };

  // Jump from complaint or list to map
  const handleSelectStreetAndOpenMap = (streetId: string) => {
    const target = streets.find((s) => s.id === streetId);
    if (!target) return alert('Bu eski kaydın yol bilgisi bulunamadı. Haritada yeniden arayın.');
    if (target) {
      setSelectedStreet(target);
      setCurrentTab('harita');
    }
  };

  // Open Petition generator with a specific street
  const handleOpenPetition = (street: StreetSegment) => {
    if (!multiSelectedStreets.some((s) => s.id === street.id)) {
      setMultiSelectedStreets([street]);
    }
    setCurrentTab('dilekce');
  };

  return (
    <div className="sk-shell flex flex-col h-dvh bg-[#F8F9FA] text-[#121212] selection:bg-[#1D4ED8] selection:text-white font-sans">
      {/* Top Main Responsive Navbar */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={go} issue={issue} onIssue={setIssue}
        streets={streets}
        selectedCity={selectedCity}
        onSelectCity={changeCity}
        activeAuthorityFilter={activeAuthorityFilter}
        onSelectAuthorityFilter={setActiveAuthorityFilter}
        onSelectStreet={(street) => {
          haptic('light');
          setSelectedStreet(street);
          setCurrentTab('harita');
        }}
        onUseGps={handleUseGps}
        isGpsLoading={isGpsLoading}
        isMultiSelectMode={isMultiSelectMode}
        onToggleMultiSelectMode={() => setIsMultiSelectMode(!isMultiSelectMode)}
        multiSelectedCount={multiSelectedStreets.length}
        utilityWorksCount={utilityWorks.length}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onSearchLocation={handleFocusLocation}
        onOpenHelp={() => setShowHelp(true)}
      />

      {/* Main Viewport Container */}
      <main className="flex-1 flex flex-col relative overflow-hidden min-h-0">
        {(currentTab==='menu'||currentTab==='rehber')&&<Hub guide={currentTab==='rehber'} issue={issue} setIssue={setIssue} go={go} help={()=>setShowHelp(true)} privacy={()=>setShowPrivacy(true)} starred={favorites} select={s=>{changeCity('ALL');handleAddStreets([s]);setSelectedStreet(s);go('harita')}} city={selectedCity} choose={changeCity} admin={()=>go('admin')}/>}
        {currentTab==='admin'&&<LocalAdmin roads={streets} complaints={complaints} proposals={proposals} update={rows=>setComplaints(()=>rows)} review={rows=>setProposals(()=>rows)}/>}
        {currentTab === 'harita' && (
          <div className="flex-1 relative w-full h-full bg-[#E9ECEF] overflow-hidden">
            {/* Full Space Map */}
            <div className="w-full h-full">
              <InteractiveMap
                streets={filteredStreets}
                selectedStreet={selectedStreet}
                onSelectStreet={(street) => { haptic('light'); setSelectedStreet(street); }}
                multiSelectedStreets={multiSelectedStreets}
                onToggleMultiSelectStreet={handleToggleMultiSelect}
                isMultiSelectMode={isMultiSelectMode}
                activeAuthorityFilter={activeAuthorityFilter}
                showActiveWorkOnly={false}
                mode={mode} changeMode={setMode} onFilter={setActiveAuthorityFilter} onMulti={()=>setIsMultiSelectMode(v=>!v)} showHeatmapOnly={mode==='reports'}
                customPinPos={customPinPos}
                onSetCustomPinPos={setCustomPinPos}
                userGpsPos={userGpsPos}
                utilityWorks={utilityWorks}
                onSelectUtilityWork={(work) => setSelectedUtilityWorkModal(work)}
                onAddStreets={handleAddStreets}
                selectedCity={selectedCity}
                onSelectCity={changeCity}
                theme={theme}
                focusLocation={focusLocation}
              />
            </div>

            {!selectedStreet && <button className="sk-report" onClick={()=>{if(streets.length){setCompose(true);setCurrentTab('sikayetler')}else setShowHelp(true)}}><MapPin size={19}/> {streets.length?'Bildir':'Yol nasıl seçilir?'}</button>}
            {/* On-Demand Desktop Sliding/Overlay Side Panel (Opens when a street is clicked) */}
            {selectedStreet && (
              <div className="hidden lg:block absolute top-[88px] left-5 z-30 w-96 max-h-[calc(100%-102px)] shadow-2xl rounded-2xl border border-neutral-300 overflow-hidden bg-white animate-in slide-in-from-left fade-in duration-300">
                <StreetDetailPanel
                  street={selectedStreet}
                  onClose={() => setSelectedStreet(null)}
                  onOpenPetition={handleOpenPetition}
                  issue={issue} setIssue={setIssue} starred={favorites.some(s=>s.id===selectedStreet.id)} toggleStar={()=>toggleStar(selectedStreet)} onOpenComplaintModal={()=>{setCompose(true);setCurrentTab('sikayetler')}}
                  onOpenCorrectionModal={(st) => setCorrectionModalStreet(st)}
                  isMultiSelected={multiSelectedStreets.some((s) => s.id === selectedStreet.id)}
                  onToggleMultiSelect={handleToggleMultiSelect}
                  complaints={complaints}
                  utilityWorks={utilityWorks}
                  onSelectUtilityWork={(work) => setSelectedUtilityWorkModal(work)}
                />
              </div>
            )}

            {/* On-Demand Mobile/Tablet Bottom Sheet Drawer (Opens when a street is clicked) */}
            {selectedStreet && (
              <div className="lg:hidden fixed inset-x-0 bottom-[calc(68px+env(safe-area-inset-bottom))] z-40 max-h-[58dvh] overflow-y-auto bg-white border-t border-neutral-300 shadow-2xl rounded-t-3xl animate-in slide-in-from-bottom duration-300">
                {/* iOS-style grab handle */}
                <div className="sticky top-0 z-10 flex justify-center pt-2.5 pb-1 bg-white/95 backdrop-blur">
                  <span className="w-10 h-1.5 rounded-full bg-neutral-300"></span>
                </div>
                <StreetDetailPanel
                  street={selectedStreet}
                  onClose={() => setSelectedStreet(null)}
                  onOpenPetition={handleOpenPetition}
                  issue={issue} setIssue={setIssue} starred={favorites.some(s=>s.id===selectedStreet.id)} toggleStar={()=>toggleStar(selectedStreet)} onOpenComplaintModal={()=>{setCompose(true);setCurrentTab('sikayetler')}}
                  onOpenCorrectionModal={(st) => setCorrectionModalStreet(st)}
                  isMultiSelected={multiSelectedStreets.some((s) => s.id === selectedStreet.id)}
                  onToggleMultiSelect={handleToggleMultiSelect}
                  complaints={complaints}
                  utilityWorks={utilityWorks}
                  onSelectUtilityWork={(work) => setSelectedUtilityWorkModal(work)}
                />
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Public Utility & Municipal Works Live Layer & List */}
        {currentTab === 'kamu_calismalari' && (
          <div className="flex-1 overflow-y-auto bg-[#F8F9FA]">
            <UtilityWorksView
              utilityWorks={utilityWorks}
              onSelectWork={(work) => setSelectedUtilityWorkModal(work)}
              onFocusOnMap={(work) => {
                const targetStreet = streets.find((s) => s.id === work.streetId);
                if (targetStreet) {
                  setSelectedStreet(targetStreet);
                }
                setCustomPinPos(work.coordinates);
                setCurrentTab('harita');
              }}
            />
          </div>
        )}

        {/* Tab 3: Complaints & Reviews */}
        {currentTab === 'sikayetler' && (
          <div className="flex-1 overflow-y-auto bg-[#F8F9FA]">
            <ComplaintList
              complaints={complaints}
              streets={streets}
              onAddComplaint={handleAddComplaint}
              onVoteComplaint={handleVoteComplaint}
              onSelectStreetAndOpenMap={handleSelectStreetAndOpenMap}
              initialSelectedStreet={selectedStreet} compose={compose} initialCategory={services[issue]?.[2]}
            />
          </div>
        )}

        {/* Tab 4: Chronic Problem Heatmap */}
        {currentTab === 'isi_haritasi' && (
          <div className="flex-1 overflow-y-auto bg-[#F8F9FA]">
            <HeatmapView
              streets={streets}
              onSelectStreetAndOpenMap={handleSelectStreetAndOpenMap}
              onSelectAuthorityFilter={(auth) => {
                setActiveAuthorityFilter(auth);
                setCurrentTab('harita');
              }}
            />
          </div>
        )}

        {/* Tab 5: Official Petition Generator */}
        {currentTab === 'dilekce' && (
          <div className="flex-1 overflow-y-auto bg-[#F8F9FA]">
            {!selectedStreet && !multiSelectedStreets.length ? (
              <button className="sk-primary m-6" onClick={() => setCurrentTab('harita')}>Dilekçe için haritadan yol seçin</button>
            ) : <PetitionGenerator
              selectedStreets={
                multiSelectedStreets.length > 0
                  ? multiSelectedStreets
                  : selectedStreet
                  ? [selectedStreet]
                  : []
              }
              onRemoveStreet={(id) =>
                multiSelectedStreets.length ? setMultiSelectedStreets((prev) => prev.filter((s) => s.id !== id)) : setSelectedStreet(null)
              }
              onClearStreets={() => { setMultiSelectedStreets([]); setSelectedStreet(null); }}
            />}
          </div>
        )}

        {/* Tab 6: Analytics & Performance Statistics */}
        {currentTab === 'istatistikler' && (
          <div className="flex-1 overflow-y-auto bg-[#F8F9FA]">
            <StatisticsDashboard
              streets={filteredStreets.filter(s =>
                (selectedCity === 'ALL' || s.city.toLocaleLowerCase('tr') === selectedCity.toLocaleLowerCase('tr')) &&
                (activeAuthorityFilter === 'ALL' || s.authorityType === activeAuthorityFilter))}
              complaints={complaints.filter(c =>
                (selectedCity === 'ALL' || c.city.toLocaleLowerCase('tr') === selectedCity.toLocaleLowerCase('tr')) &&
                (activeAuthorityFilter === 'ALL' || c.authorityType === activeAuthorityFilter))}
              selectedCity={selectedCity}
              onSelectStreetAndOpenMap={handleSelectStreetAndOpenMap}
            />
          </div>
        )}
      </main>

      {/* Authority Correction Community Modal */}
      {correctionModalStreet && (
        <CorrectionModal
          street={correctionModalStreet}
          onClose={() => setCorrectionModalStreet(null)}
          proposals={proposals}
          onAddProposal={handleAddProposal}
          onVoteProposal={handleVoteProposal}
        />
      )}

      {/* Public Utility Work Detailed Permit & Safety Modal */}
      {selectedUtilityWorkModal && (
        <UtilityWorkDetailModal
          work={selectedUtilityWorkModal}
          onClose={() => setSelectedUtilityWorkModal(null)}
          streets={streets}
          onSelectStreet={(streetId) => {
            handleSelectStreetAndOpenMap(streetId);
            setSelectedUtilityWorkModal(null);
          }}
        />
      )}

      {/* How it works tutorial */}
      {showHelp && <HowItWorks onClose={() => setShowHelp(false)} />}

      {/* Privacy / KVKK */}
      {showPrivacy && <PrivacyModal onClose={() => setShowPrivacy(false)} />}
    </div>
  );
}
