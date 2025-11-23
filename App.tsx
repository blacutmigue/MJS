
import React, { useState, useEffect, useRef } from 'react';
import { 
  HeartIcon, HomeIcon, CalendarIcon, ListIcon, 
  ClockIcon, PlusIcon, SparklesIcon, CameraIcon, ChevronLeftIcon, ChevronRightIcon, StarIcon, XIcon,
  BellIcon, DownloadIcon, UploadIcon, TrashIcon
} from './components/Icons';
import type { Plan, Goal, AppEvent, Note, Memory, Category, Duration } from './types';

// --- INITIAL MOCK DATA ---
const INITIAL_PLANS: Plan[] = [
  { id: '1', title: 'Cena en la terraza', category: 'Comida', duration: '2h', note: 'Pedir sushi y poner velas', priority: true, isCompleted: false, tags: ['noche', 'romántico'] },
  { id: '2', title: 'Maratón de Harry Potter', category: 'Cine', duration: 'Día', note: 'Preparar palomitas dulces', priority: false, isCompleted: false, tags: ['fin de semana', 'frío'] },
  { id: '3', title: 'Picnic en el parque', category: 'Lugares', duration: 'Tarde', note: 'Llevar mantel y frutas', priority: true, isCompleted: false, tags: ['tarde', 'sol'] },
  { id: '4', title: 'Ir al Ikea', category: 'Compras', duration: '2h', note: 'Buscar lámpara nueva', priority: false, isCompleted: false, tags: ['casa'] },
];

const INITIAL_EVENTS: AppEvent[] = [
  { id: '1', date: '2023-11-14', title: 'Aniversario de novios', type: 'anniversary', reminders: [3, 1] },
  { id: '2', date: '2023-12-25', title: 'Cena de Navidad', type: 'date', reminders: [7, 3, 1] },
];

const INITIAL_GOALS: Goal[] = [
  { id: '1', title: 'Viaje a Japón', isCompleted: false, steps: [{ id: 's1', text: 'Ahorrar 2000€', done: true }, { id: 's2', text: 'Comprar vuelos', done: false }] },
];

const INITIAL_NOTES: Note[] = [
  { id: '1', content: 'Le gustan los chocolates kinder', type: 'gift' },
];

const INITIAL_MEMORIES: Memory[] = [
  { id: '1', date: '12/05/2023', description: 'Primer viaje juntos', color: 'bg-rose-200' },
  { id: '2', date: '10/08/2023', description: 'El día de la playa', color: 'bg-blue-200' },
  { id: '3', date: '01/01/2024', description: 'Año nuevo', color: 'bg-purple-200' },
];

// --- UTILITY COMPONENTS ---

const SectionHeader = ({ title, subtitle }: { title: string, subtitle?: string }) => (
  <div className="mb-6 px-1">
    <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{title}</h2>
    {subtitle && <p className="text-slate-400 font-medium text-sm mt-0.5">{subtitle}</p>}
  </div>
);

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

const Card: React.FC<CardProps> = ({ children, className = "", onClick }) => (
  <div 
    onClick={onClick} 
    className={`
      bg-white/70 backdrop-blur-md rounded-3xl p-5 
      shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/50
      transition-all duration-300
      ${className} 
      ${onClick ? 'active:scale-[0.98] hover:shadow-lg cursor-pointer' : ''}
    `}
  >
    {children}
  </div>
);

interface BadgeProps {
  children: React.ReactNode;
  color?: string;
}

const Badge: React.FC<BadgeProps> = ({ children, color = "bg-slate-100 text-slate-500" }) => (
  <span className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${color}`}>
    {children}
  </span>
);

// --- MAIN APP COMPONENT ---

const App: React.FC = () => {
  // State
  const [currentView, setCurrentView] = useState<'dashboard' | 'plans' | 'time' | 'calendar' | 'goals' | 'notes' | 'memories' | 'settings'>('dashboard');
  const [plans, setPlans] = useState<Plan[]>(INITIAL_PLANS);
  const [events, setEvents] = useState<AppEvent[]>(INITIAL_EVENTS);
  const [goals, setGoals] = useState<Goal[]>(INITIAL_GOALS);
  const [notes, setNotes] = useState<Note[]>(INITIAL_NOTES);
  const [memories, setMemories] = useState<Memory[]>(INITIAL_MEMORIES);
  
  // Surprise Logic
  const [showSurprise, setShowSurprise] = useState(false);
  const [surprisePlan, setSurprisePlan] = useState<Plan | null>(null);

  // Add Plan Modal State
  const [showAddPlanModal, setShowAddPlanModal] = useState(false);
  const [newPlanTitle, setNewPlanTitle] = useState('');
  const [newPlanCategory, setNewPlanCategory] = useState<Category>('Comida');
  const [newPlanDuration, setNewPlanDuration] = useState<Duration>('1h');
  const [newPlanNote, setNewPlanNote] = useState('');
  const [newPlanPriority, setNewPlanPriority] = useState(false);
  const [newPlanTags, setNewPlanTags] = useState('');
  const [newPlanDate, setNewPlanDate] = useState('');
  const [newPlanReminders, setNewPlanReminders] = useState<number[]>([]);

  // Add Event Modal State
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDate, setNewEventDate] = useState('');
  const [newEventType, setNewEventType] = useState<'date' | 'anniversary' | 'reminder'>('reminder');
  const [newEventReminders, setNewEventReminders] = useState<number[]>([]);

  // Add Goal Modal State
  const [showAddGoalModal, setShowAddGoalModal] = useState(false);
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalSteps, setNewGoalSteps] = useState<string[]>([]);
  const [currentStepText, setCurrentStepText] = useState('');

  // Add Memory State
  const [showAddMemoryModal, setShowAddMemoryModal] = useState(false);
  const [newMemoryImage, setNewMemoryImage] = useState<string>('');
  const [newMemoryDate, setNewMemoryDate] = useState('');
  const [newMemoryDesc, setNewMemoryDesc] = useState('');
  const photoInputRef = useRef<HTMLInputElement>(null);

  // Helpers
  const toggleSelection = (value: number, currentList: number[], setter: React.Dispatch<React.SetStateAction<number[]>>) => {
    if (currentList.includes(value)) {
      setter(currentList.filter(i => i !== value));
    } else {
      setter([...currentList, value]);
    }
  };

  const getActiveReminders = () => {
    const today = new Date();
    const todayTime = today.getTime();
    
    // 1. Process standard Events
    const activeEvents = events.map(evt => {
        const eventDate = new Date(evt.date + 'T00:00:00'); 
        const diffTime = eventDate.getTime() - todayTime;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 

        if (diffDays === 0) return { ...evt, displayDate: evt.date, isToday: true, source: 'event' };
        
        if (evt.reminders && evt.reminders.length > 0) {
           const maxReminderDays = Math.max(...evt.reminders);
           if (diffDays > 0 && diffDays <= maxReminderDays) {
              return { ...evt, displayDate: evt.date, isToday: false, diffDays, source: 'event' };
           }
        }
        return null;
    }).filter(Boolean);

    // 2. Process Scheduled Plans
    const activePlans = plans.filter(p => p.scheduledDate && p.reminders && p.reminders.length > 0).map(plan => {
        if (!plan.scheduledDate) return null;
        const planDate = new Date(plan.scheduledDate);
        const diffTime = planDate.getTime() - todayTime;
        const diffMinutes = Math.floor(diffTime / (1000 * 60)); 

        const reminders = plan.reminders || [];
        const maxReminderMinutes = Math.max(...reminders);
        
        if (diffMinutes > 0 && diffMinutes <= maxReminderMinutes) {
             const hours = Math.floor(diffMinutes / 60);
             const days = Math.floor(hours / 24);
             let diffString = '';
             if (days > 0) diffString = `${days} días`;
             else if (hours > 0) diffString = `${hours} horas`;
             else diffString = `${diffMinutes} min`;

             return { 
                 id: plan.id, 
                 title: `Plan: ${plan.title}`, 
                 displayDate: planDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}), 
                 isToday: planDate.toDateString() === today.toDateString(),
                 diffString,
                 source: 'plan' 
            };
        }
        if (diffMinutes <= 0 && diffMinutes > -120) {
             return { 
                 id: plan.id, 
                 title: `Plan: ${plan.title}`, 
                 displayDate: 'Ahora',
                 isToday: true,
                 diffString: 'En curso',
                 source: 'plan'
             }
        }
        return null;
    }).filter(Boolean);

    return [...activeEvents, ...activePlans];
  };

  const activeReminders = getActiveReminders();

  const triggerSurprise = () => {
    const availablePlans = plans.filter(p => !p.isCompleted);
    const priorityPlans = availablePlans.filter(p => p.priority);
    const pool = priorityPlans.length > 0 ? priorityPlans : availablePlans;
    
    if (pool.length > 0) {
      const random = pool[Math.floor(Math.random() * pool.length)];
      setSurprisePlan(random);
      setShowSurprise(true);
    } else {
      alert("¡No hay planes pendientes! Agrega uno nuevo.");
    }
  };

  const resetForm = () => {
    setNewPlanTitle('');
    setNewPlanCategory('Comida');
    setNewPlanDuration('1h');
    setNewPlanNote('');
    setNewPlanPriority(false);
    setNewPlanTags('');
    setNewPlanDate('');
    setNewPlanReminders([]);
  };

  const handleAddPlan = () => {
    if (!newPlanTitle.trim()) return;
    const newPlan: Plan = {
        id: Date.now().toString(),
        title: newPlanTitle,
        category: newPlanCategory,
        duration: newPlanDuration,
        note: newPlanNote,
        priority: newPlanPriority,
        isCompleted: false,
        tags: newPlanTags.split(',').map(t => t.trim()).filter(t => t.length > 0),
        scheduledDate: newPlanDate || undefined,
        reminders: newPlanReminders.length > 0 ? newPlanReminders : undefined
    };
    setPlans(prev => [newPlan, ...prev]);
    setShowAddPlanModal(false);
    resetForm();
  };

  const handleAddEvent = () => {
    if (!newEventTitle.trim() || !newEventDate) return;
    const newEvent: AppEvent = {
      id: Date.now().toString(),
      title: newEventTitle,
      date: newEventDate,
      type: newEventType,
      reminders: newEventReminders.length > 0 ? newEventReminders : undefined
    };
    setEvents(prev => [...prev, newEvent].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
    setShowAddEventModal(false);
    setNewEventTitle('');
    setNewEventDate('');
    setNewEventType('reminder');
    setNewEventReminders([]);
  };

  // GOAL FUNCTIONS
  const handleAddGoal = () => {
    if (!newGoalTitle.trim()) return;
    const newGoal: Goal = {
        id: Date.now().toString(),
        title: newGoalTitle,
        isCompleted: false,
        steps: newGoalSteps.map((text, idx) => ({
            id: `s-${Date.now()}-${idx}`,
            text,
            done: false
        }))
    };
    setGoals(prev => [newGoal, ...prev]);
    setShowAddGoalModal(false);
    setNewGoalTitle('');
    setNewGoalSteps([]);
  };

  const addStepToGoal = () => {
    if (currentStepText.trim()) {
        setNewGoalSteps([...newGoalSteps, currentStepText]);
        setCurrentStepText('');
    }
  };

  // MEMORY FUNCTIONS
  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setNewMemoryImage(reader.result as string);
            setShowAddMemoryModal(true);
            setNewMemoryDate(new Date().toLocaleDateString());
        };
        reader.readAsDataURL(file);
    }
    // clear input
    if(photoInputRef.current) photoInputRef.current.value = "";
  };

  const handleSaveMemory = () => {
    if (!newMemoryImage) return;
    const newMem: Memory = {
        id: Date.now().toString(),
        date: newMemoryDate,
        description: newMemoryDesc || 'Recuerdo especial',
        color: 'bg-slate-100', // Fallback
        imageBase64: newMemoryImage
    };
    setMemories(prev => [newMem, ...prev]);
    setShowAddMemoryModal(false);
    setNewMemoryImage('');
    setNewMemoryDesc('');
    setNewMemoryDate('');
  };

  // Backup Functions
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportBackup = () => {
    const data = { version: "1.1", timestamp: new Date().toISOString(), plans, events, goals, notes, memories };
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `MYJ_Backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const data = JSON.parse(event.target?.result as string);
            if (data.plans) setPlans(data.plans);
            if (data.events) setEvents(data.events);
            if (data.goals) setGoals(data.goals);
            if (data.notes) setNotes(data.notes);
            if (data.memories) setMemories(data.memories);
            alert("¡Backup restaurado con éxito!");
        } catch (error) {
            alert("Error al leer el archivo de backup.");
        }
    };
    reader.readAsText(file);
    if(fileInputRef.current) fileInputRef.current.value = "";
  };

  // --- VIEWS ---

  const Dashboard = () => (
    <div className="space-y-6 pb-28 animate-fade-in">
      <header className="flex justify-between items-center pt-4 px-1">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">
             <span className="bg-clip-text text-transparent bg-gradient-to-r from-sky-400 to-blue-600">Nosotros</span>
             <span className="text-[#FFC4DD] ml-1">♥</span>
          </h1>
          <p className="text-slate-400 font-medium">¿Qué historia creamos hoy?</p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-white shadow-md flex items-center justify-center text-[#AEE2FF]">
          <HeartIcon className="w-6 h-6 fill-current" />
        </div>
      </header>

      {/* REMINDERS SECTION */}
      {activeReminders.length > 0 && (
          <section className="animate-fade-in">
              <div className="flex items-center gap-2 mb-3 px-1">
                  <BellIcon className="w-5 h-5 text-amber-500" />
                  <h2 className="text-lg font-bold text-slate-700">No olvidar</h2>
              </div>
              <div className="space-y-3">
                  {activeReminders.map((evt: any, idx) => {
                      let displayText = '';
                      if (evt.source === 'plan') {
                          displayText = evt.isToday ? `¡Hoy a las ${evt.displayDate}!` : `Faltan ${evt.diffString}`;
                      } else {
                          displayText = evt.isToday ? '¡Es hoy!' : `Faltan ${evt.diffDays} días (${evt.displayDate})`;
                      }

                      return (
                        <div key={`${evt.id}-${idx}`} className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-100 p-5 rounded-3xl flex items-center justify-between shadow-sm">
                             <div>
                                 <p className="font-bold text-slate-800">{evt.title}</p>
                                 <p className="text-xs text-amber-600 font-bold uppercase tracking-wide mt-1">
                                     {displayText}
                                 </p>
                             </div>
                             {evt.isToday && <span className="flex h-3 w-3 relative">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-orange-500"></span>
                              </span>}
                        </div>
                      )
                  })}
              </div>
          </section>
      )}

      {/* Surprise Button */}
      <button 
        onClick={triggerSurprise}
        className="w-full relative overflow-hidden group bg-gradient-to-br from-[#AEE2FF] via-[#90d7ff] to-[#FFC4DD] p-8 rounded-[2rem] text-white shadow-xl shadow-blue-200/50 transform transition-all active:scale-95"
      >
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-white/20 blur-3xl rounded-full"></div>
        <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-pink-300/30 blur-3xl rounded-full"></div>
        
        <div className="relative z-10 flex flex-col items-center justify-center space-y-1">
          <SparklesIcon className="w-10 h-10 animate-pulse text-white drop-shadow-sm mb-2" />
          <span className="text-2xl font-black uppercase tracking-widest drop-shadow-sm">Sugerir Algo</span>
          <span className="text-sm font-medium opacity-90">¡Dejemos que el destino decida!</span>
        </div>
      </button>

      {/* Quick Access */}
      <div className="grid grid-cols-2 gap-4">
        <Card onClick={() => setCurrentView('time')} className="flex flex-col items-center justify-center py-8 gap-3 border-none shadow-md">
           <div className="p-4 bg-indigo-50 rounded-2xl text-indigo-500">
             <ClockIcon className="w-7 h-7" />
           </div>
           <span className="font-bold text-slate-600">Tengo Tiempo</span>
        </Card>
        <Card onClick={() => setCurrentView('plans')} className="flex flex-col items-center justify-center py-8 gap-3 border-none shadow-md">
           <div className="p-4 bg-rose-50 rounded-2xl text-rose-500">
             <ListIcon className="w-7 h-7" />
           </div>
           <span className="font-bold text-slate-600">Ver Planes</span>
        </Card>
      </div>

      {/* Highlighted/Priority */}
      <section>
        <SectionHeader title="Destacados" subtitle="Nuestras prioridades" />
        <div className="space-y-4">
          {plans.filter(p => p.priority && !p.isCompleted).slice(0, 3).map(plan => (
            <Card key={plan.id} className="flex justify-between items-center !p-6 border-l-[6px] border-l-[#FFC4DD]">
              <div>
                <h3 className="font-bold text-lg text-slate-800">{plan.title}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{plan.category}</span>
                  <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{plan.duration}</span>
                </div>
              </div>
              {plan.priority && <StarIcon className="w-6 h-6 text-amber-400 fill-amber-400 drop-shadow-sm" />}
            </Card>
          ))}
          {plans.filter(p => p.priority && !p.isCompleted).length === 0 && (
            <div className="text-center p-10 bg-white/50 rounded-3xl border-2 border-dashed border-slate-200">
              <p className="text-slate-400 font-medium">No hay destacados aún</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );

  const PlansView = () => {
    const categories: Category[] = ['Comida', 'Cine', 'Lugares', 'Series', 'Compras', 'Rápido', 'Largo', 'Aventura', 'Finde'];
    const [selectedCat, setSelectedCat] = useState<Category | 'All'>('All');

    const filteredPlans = selectedCat === 'All' ? plans : plans.filter(p => p.category === selectedCat);

    return (
      <div className="pb-28 animate-fade-in">
        <SectionHeader title="Nuestros Planes" subtitle="Biblioteca de aventuras" />
        
        {/* Categories Scroll */}
        <div className="flex overflow-x-auto gap-3 pb-6 -mx-6 px-6 no-scrollbar snap-x">
          <button 
            onClick={() => setSelectedCat('All')}
            className={`whitespace-nowrap px-6 py-3 rounded-2xl text-sm font-bold transition-all snap-start ${selectedCat === 'All' ? 'bg-slate-800 text-white shadow-lg shadow-slate-200' : 'bg-white text-slate-500 shadow-sm'}`}
          >
            Todos
          </button>
          {categories.map(cat => (
            <button 
              key={cat}
              onClick={() => setSelectedCat(cat)}
              className={`whitespace-nowrap px-6 py-3 rounded-2xl text-sm font-bold transition-all snap-start ${selectedCat === cat ? 'bg-[#AEE2FF] text-[#004477] shadow-lg shadow-blue-100' : 'bg-white text-slate-500 shadow-sm'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid gap-4">
          {filteredPlans.map(plan => (
            <Card key={plan.id} className="relative overflow-hidden group">
               <div className="flex justify-between items-start">
                  <div className="flex-1 pr-4">
                    <h3 className="font-bold text-xl text-slate-800 leading-tight">{plan.title}</h3>
                    {plan.note && <p className="text-slate-500 text-sm mt-2 leading-relaxed">{plan.note}</p>}
                    <div className="flex flex-wrap gap-2 mt-4">
                        <Badge color="bg-slate-100 text-slate-600">{plan.category}</Badge>
                        <Badge color="bg-indigo-50 text-indigo-500">{plan.duration}</Badge>
                        {plan.scheduledDate && (
                            <Badge color="bg-green-50 text-green-600">
                                {new Date(plan.scheduledDate).toLocaleDateString(undefined, {month:'short', day:'numeric'})}
                            </Badge>
                        )}
                    </div>
                  </div>
                  {plan.priority && <div className="bg-amber-100 p-2 rounded-xl"><StarIcon className="w-5 h-5 text-amber-500 fill-amber-500" /></div>}
               </div>
            </Card>
          ))}
        </div>

        {/* FAB */}
        <button 
            onClick={() => setShowAddPlanModal(true)}
            className="fixed bottom-28 right-6 w-16 h-16 bg-[#FFC4DD] rounded-full shadow-xl shadow-pink-200 flex items-center justify-center text-[#CC0066] hover:scale-110 active:scale-95 transition-all z-20"
        >
          <PlusIcon className="w-8 h-8" strokeWidth={2.5} />
        </button>
      </div>
    );
  };

  const TimeView = () => {
    const [selectedTime, setSelectedTime] = useState<Duration | null>(null);
    const durations: Duration[] = ['30m', '1h', '2h', 'Tarde', 'Día'];

    const matchedPlans = selectedTime ? plans.filter(p => p.duration === selectedTime) : [];

    return (
      <div className="pb-28 h-full flex flex-col animate-fade-in">
        <SectionHeader title="Tiempo Disponible" subtitle="Filtra por duración" />
        
        <div className="grid grid-cols-3 gap-4 mb-8">
            {durations.map(d => (
                <button 
                    key={d}
                    onClick={() => setSelectedTime(d)}
                    className={`p-5 rounded-2xl font-bold text-center transition-all ${selectedTime === d ? 'bg-[#AEE2FF] text-[#004477] shadow-lg shadow-blue-200 scale-105' : 'bg-white text-slate-400 shadow-sm'}`}
                >
                    {d}
                </button>
            ))}
        </div>

        {selectedTime && (
            <div className="flex-1">
                <h3 className="text-xl font-bold mb-5 text-slate-700 px-1">Ideal para {selectedTime}:</h3>
                <div className="space-y-4">
                    {matchedPlans.length > 0 ? matchedPlans.map(plan => (
                         <Card key={plan.id} className="border-l-[6px] border-l-[#AEE2FF]">
                            <h4 className="font-bold text-lg text-slate-800">{plan.title}</h4>
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-wide mt-1">{plan.category}</p>
                         </Card>
                    )) : (
                        <div className="text-center p-12 bg-white/50 rounded-3xl border border-dashed border-slate-200">
                            <p className="text-slate-400">No hay planes específicos para esta duración.</p>
                        </div>
                    )}
                </div>
            </div>
        )}
      </div>
    );
  };

  const CalendarView = () => {
    // Calendar State
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDateStr, setSelectedDateStr] = useState<string>(new Date().toISOString().slice(0, 10));

    // Calendar Helpers
    const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
    const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const startDay = getFirstDayOfMonth(year, month);
    
    // Month Navigation
    const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
    const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));

    // Get agenda for selected date
    const getAgendaForDate = (dateStr: string) => {
        // Events
        const dateEvents = events.filter(e => e.date === dateStr);
        // Scheduled Plans
        const datePlans = plans.filter(p => p.scheduledDate && p.scheduledDate.startsWith(dateStr));
        
        return { dateEvents, datePlans };
    };

    const { dateEvents, datePlans } = getAgendaForDate(selectedDateStr);
    const hasAgenda = dateEvents.length > 0 || datePlans.length > 0;

    return (
        <div className="pb-28 animate-fade-in relative">
            <SectionHeader title="Calendario" subtitle="Nuestras fechas importantes" />
            
            <div className="bg-white/80 backdrop-blur-md rounded-[2rem] p-6 shadow-sm mb-8">
                {/* Header: Month/Nav */}
                <div className="flex justify-between items-center mb-8">
                    <button onClick={prevMonth} className="p-3 bg-slate-50 hover:bg-slate-100 rounded-2xl text-slate-600 transition-colors"><ChevronLeftIcon /></button>
                    <span className="text-xl font-black text-slate-800 capitalize tracking-tight">
                        {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                    </span>
                    <button onClick={nextMonth} className="p-3 bg-slate-50 hover:bg-slate-100 rounded-2xl text-slate-600 transition-colors"><ChevronRightIcon /></button>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-7 gap-2 text-center text-xs mb-4">
                    {['D','L','M','X','J','V','S'].map(d => <span key={d} className="font-bold text-slate-300 uppercase">{d}</span>)}
                </div>
                <div className="grid grid-cols-7 gap-y-3 gap-x-1 justify-items-center">
                    {Array.from({ length: startDay }).map((_, i) => <div key={`empty-${i}`} />)}
                    {Array.from({ length: daysInMonth }).map((_, i) => {
                        const day = i + 1;
                        const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                        const isSelected = selectedDateStr === dateString;
                        const hasEvent = events.some(e => e.date === dateString);
                        const hasPlan = plans.some(p => p.scheduledDate && p.scheduledDate.startsWith(dateString));

                        return (
                            <div 
                                key={day} 
                                onClick={() => setSelectedDateStr(dateString)}
                                className={`
                                    h-10 w-10 flex flex-col items-center justify-center rounded-xl cursor-pointer transition-all duration-300 relative
                                    ${isSelected ? 'bg-slate-800 text-white shadow-lg transform scale-110 z-10' : 'text-slate-500 hover:bg-slate-50'}
                                `}
                            >
                                <span className="text-sm font-semibold">{day}</span>
                                <div className="flex gap-1 absolute bottom-1.5">
                                    {hasEvent && <div className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-[#FFC4DD]' : 'bg-[#CC0066]'}`}></div>}
                                    {hasPlan && <div className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-[#AEE2FF]' : 'bg-[#0077CC]'}`}></div>}
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Didactic Agenda View */}
            <div className="min-h-[150px]">
                <h3 className="font-bold text-xl text-slate-800 mb-4 px-1 flex items-center gap-2">
                    Agenda <span className="text-slate-300">|</span> <span className="text-[#0077CC]">{new Date(selectedDateStr).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric'})}</span>
                </h3>

                {!hasAgenda && (
                    <div className="text-center py-10 bg-white/40 rounded-3xl border border-dashed border-slate-200">
                        <p className="text-slate-400 font-medium">Nada por aquí.</p>
                        <button onClick={() => setShowAddEventModal(true)} className="text-sm font-bold text-[#0077CC] mt-2 hover:underline">Agregar evento</button>
                    </div>
                )}

                <div className="space-y-4">
                    {/* Events List */}
                    {dateEvents.map(event => (
                        <div key={event.id} className="flex items-center gap-5 bg-white p-5 rounded-3xl shadow-sm border-l-[6px] border-l-[#FFC4DD]">
                            <div className="flex flex-col items-center justify-center w-12 h-12 bg-[#FFC4DD]/30 rounded-2xl text-[#CC0066]">
                                <HeartIcon className="w-6 h-6"/>
                            </div>
                            <div>
                                <p className="font-bold text-lg text-slate-800">{event.title}</p>
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{event.type}</span>
                            </div>
                        </div>
                    ))}

                    {/* Plans List */}
                    {datePlans.map(plan => (
                         <div key={plan.id} className="flex items-center gap-5 bg-white p-5 rounded-3xl shadow-sm border-l-[6px] border-l-[#AEE2FF]">
                            <div className="flex flex-col items-center justify-center w-12 h-12 bg-[#AEE2FF]/30 rounded-2xl text-[#0077CC]">
                                <ClockIcon className="w-6 h-6"/>
                            </div>
                            <div>
                                <p className="font-bold text-lg text-slate-800">{plan.title}</p>
                                <div className="flex gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">
                                    <span>{new Date(plan.scheduledDate!).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
                                    <span>• {plan.category}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* FAB to Add Event */}
            <button 
                onClick={() => setShowAddEventModal(true)}
                className="fixed bottom-28 right-6 w-16 h-16 bg-[#0077CC] rounded-full shadow-xl shadow-blue-200 flex items-center justify-center text-white hover:scale-110 active:scale-95 transition-all z-20"
            >
            <PlusIcon className="w-8 h-8" strokeWidth={2.5} />
            </button>
        </div>
    );
  };

  const GoalsView = () => (
    <div className="pb-28 animate-fade-in relative">
        <SectionHeader title="Sueños" subtitle="Nuestras metas compartidas" />
        <div className="space-y-6">
            {goals.map(goal => (
                <Card key={goal.id} className="!p-8">
                    <div className="flex justify-between items-start mb-6">
                        <h3 className="text-2xl font-bold text-slate-800">{goal.title}</h3>
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shadow-inner">
                             <span className="text-xs font-black text-slate-600">
                                {goal.steps.length > 0 ? Math.round((goal.steps.filter(s => s.done).length / goal.steps.length) * 100) : 0}%
                             </span>
                        </div>
                    </div>
                    <div className="space-y-4">
                        {goal.steps.length > 0 ? goal.steps.map(step => (
                            <div key={step.id} 
                                onClick={() => {
                                    const newGoals = goals.map(g => {
                                        if (g.id === goal.id) {
                                            return { ...g, steps: g.steps.map(s => s.id === step.id ? { ...s, done: !s.done } : s) }
                                        }
                                        return g;
                                    });
                                    setGoals(newGoals);
                                }}
                                className="flex items-center gap-4 cursor-pointer group"
                            >
                                <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-300 ${step.done ? 'bg-[#AEE2FF] border-[#AEE2FF]' : 'border-slate-200 group-hover:border-[#AEE2FF]'}`}>
                                    {step.done && <svg className="w-4 h-4 text-[#004477]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                                </div>
                                <span className={`text-lg transition-colors ${step.done ? 'text-slate-300 line-through decoration-slate-300' : 'text-slate-600 font-medium'}`}>{step.text}</span>
                            </div>
                        )) : <p className="text-sm text-slate-400 italic">Sin pasos definidos</p>}
                    </div>
                </Card>
            ))}
        </div>

        {/* FAB for Goals */}
        <button 
            onClick={() => setShowAddGoalModal(true)}
            className="fixed bottom-28 right-6 w-16 h-16 bg-[#AEE2FF] rounded-full shadow-xl shadow-blue-200 flex items-center justify-center text-[#004477] hover:scale-110 active:scale-95 transition-all z-20"
        >
          <PlusIcon className="w-8 h-8" strokeWidth={2.5} />
        </button>
    </div>
  );

  const NotesView = () => (
    <div className="pb-28 animate-fade-in">
      <SectionHeader title="Notas Rápidas" subtitle="Ideas, frases y regalos" />
      <div className="grid grid-cols-2 gap-4">
          <Card className="bg-amber-50/80 border-none !shadow-none">
             <h4 className="font-bold text-amber-800 mb-3 text-lg">Regalos</h4>
             <ul className="text-sm text-amber-900/80 space-y-3 pl-1">
                {notes.filter(n => n.type === 'gift').map(n => (
                    <li key={n.id} className="flex gap-2 items-start">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0"></span>
                        <span className="leading-relaxed font-medium">{n.content}</span>
                    </li>
                ))}
             </ul>
          </Card>
          <Card className="bg-sky-50/80 border-none !shadow-none">
             <h4 className="font-bold text-sky-800 mb-3 text-lg">Ideas</h4>
             <ul className="text-sm text-sky-900/80 space-y-3 pl-1">
                {notes.filter(n => n.type === 'idea').map(n => (
                     <li key={n.id} className="flex gap-2 items-start">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-sky-400 flex-shrink-0"></span>
                        <span className="leading-relaxed font-medium">{n.content}</span>
                    </li>
                ))}
                <li className="opacity-50 italic text-xs mt-4">+ Añadir nueva...</li>
             </ul>
          </Card>
      </div>
      <div className="mt-8 px-1">
        <h3 className="font-bold text-lg text-slate-700 mb-4">Frases guardadas</h3>
        {notes.filter(n => n.type === 'phrase').length === 0 ? (
            <div className="p-6 rounded-2xl bg-slate-100 border border-slate-200">
                <p className="text-slate-400 text-sm font-medium">No has guardado frases todavía.</p>
            </div>
        ) : null}
      </div>
    </div>
  );

  const MemoriesView = () => (
    <div className="pb-28 animate-fade-in">
         <SectionHeader title="Caja de Recuerdos" subtitle="Momentos congelados" />
         <div className="columns-2 gap-4 space-y-4">
            {memories.map(mem => (
                <div key={mem.id} className="break-inside-avoid">
                    <div className={`w-full rounded-3xl mb-3 relative overflow-hidden group shadow-sm bg-slate-100`}>
                         {mem.imageBase64 ? (
                            <img src={mem.imageBase64} alt={mem.description} className="w-full h-auto object-cover" />
                         ) : (
                            <div className={`w-full aspect-[4/5] ${mem.color}`} />
                         )}
                         <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/10 backdrop-blur-[2px]">
                             <HeartIcon className="text-white w-8 h-8 drop-shadow-md" />
                         </div>
                    </div>
                    <div className="px-1">
                        <p className="font-bold text-sm text-slate-800 leading-tight">{mem.description}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">{mem.date}</p>
                    </div>
                </div>
            ))}
            
            <button 
                onClick={() => photoInputRef.current?.click()}
                className="w-full aspect-[4/5] rounded-3xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer break-inside-avoid"
            >
                <CameraIcon className="w-8 h-8 mb-2" />
                <span className="text-xs font-bold uppercase tracking-wide">Agregar foto</span>
                <input 
                    type="file" 
                    ref={photoInputRef}
                    onChange={handlePhotoSelect}
                    accept="image/*"
                    className="hidden"
                />
            </button>
         </div>
    </div>
  );

  const SettingsView = () => (
    <div className="pb-28 animate-fade-in">
        <SectionHeader title="Ajustes" subtitle="Configura MYJ" />
        <div className="space-y-6">
            {/* Backup Section */}
            <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2 mb-3">Copia de Seguridad</h3>
                <Card className="!p-6">
                    <div className="flex gap-4">
                        <button 
                            onClick={handleExportBackup}
                            className="flex-1 flex flex-col items-center justify-center p-5 bg-sky-50 rounded-2xl hover:bg-sky-100 transition-colors gap-3 group"
                        >
                            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm text-[#0077CC] group-hover:scale-110 transition-transform">
                                <DownloadIcon className="w-5 h-5" />
                            </div>
                            <span className="text-sm font-bold text-slate-700">Exportar</span>
                        </button>
                        
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="flex-1 flex flex-col items-center justify-center p-5 bg-pink-50 rounded-2xl hover:bg-pink-100 transition-colors gap-3 group relative"
                        >
                            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm text-[#CC0066] group-hover:scale-110 transition-transform">
                                <UploadIcon className="w-5 h-5" />
                            </div>
                            <span className="text-sm font-bold text-slate-700">Restaurar</span>
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                onChange={handleImportBackup} 
                                accept=".json" 
                                className="hidden" 
                            />
                        </button>
                    </div>
                </Card>
            </div>

            <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2 mb-3">General</h3>
                <div className="space-y-3">
                    <Card className="flex items-center justify-between !py-4">
                        <span className="font-medium text-slate-700">Tema de colores</span>
                        <div className="flex -space-x-2">
                            <div className="w-8 h-8 rounded-full bg-[#AEE2FF] border-2 border-white"></div>
                            <div className="w-8 h-8 rounded-full bg-[#FFC4DD] border-2 border-white"></div>
                        </div>
                    </Card>
                    <Card className="flex items-center justify-between !py-4">
                        <span className="font-medium text-slate-700">Sincronización</span>
                        <Badge color="bg-emerald-100 text-emerald-600">Activo</Badge>
                    </Card>
                </div>
            </div>
            
            <div className="pt-10 text-center">
                <h3 className="font-black text-xl text-slate-300 tracking-tight">MYJ</h3>
                <p className="text-xs font-medium text-slate-400 mt-1">v1.1 • Hecho con amor</p>
            </div>
        </div>
    </div>
  );

  // --- MAIN RENDER ---

  const renderView = () => {
    switch(currentView) {
        case 'dashboard': return <Dashboard />;
        case 'plans': return <PlansView />;
        case 'time': return <TimeView />;
        case 'calendar': return <CalendarView />;
        case 'goals': return <GoalsView />;
        case 'notes': return <NotesView />;
        case 'memories': return <MemoriesView />;
        case 'settings': return <SettingsView />;
        default: return <Dashboard />;
    }
  };

  return (
    <div className="max-w-md mx-auto h-screen relative overflow-hidden flex flex-col">
      
      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto no-scrollbar p-6 pb-32">
          {currentView !== 'dashboard' && (
              <button 
                onClick={() => setCurrentView('dashboard')} 
                className="mb-6 flex items-center text-slate-400 hover:text-slate-800 transition-colors text-sm font-bold tracking-wide"
              >
                  <ChevronLeftIcon className="w-5 h-5 mr-1" />
                  Volver
              </button>
          )}
          {renderView()}
      </main>

      {/* Floating Navigation Bar */}
      <div className="fixed bottom-6 left-0 w-full z-50 px-4 pointer-events-none">
          <nav className="max-w-md mx-auto pointer-events-auto bg-white/90 backdrop-blur-xl border border-white/50 shadow-2xl rounded-full px-6 py-4 flex justify-between items-center">
            <button onClick={() => setCurrentView('dashboard')} className={`transition-colors ${currentView === 'dashboard' ? 'text-[#0077CC]' : 'text-slate-400 hover:text-slate-600'}`}>
                <HomeIcon className="w-7 h-7" />
            </button>
            
            <button onClick={() => setCurrentView('calendar')} className={`transition-colors ${currentView === 'calendar' ? 'text-[#CC0066]' : 'text-slate-400 hover:text-slate-600'}`}>
                <CalendarIcon className="w-7 h-7" />
            </button>

            {/* Floating Action Button integrated in dock */}
            <button 
                onClick={() => setCurrentView('goals')} 
                className="bg-slate-800 text-white p-4 rounded-full shadow-lg shadow-slate-400 hover:scale-110 transition-transform -mt-12 border-4 border-[#f8fafc]"
            >
                <StarIcon className="w-6 h-6 fill-current" />
            </button>

            <button onClick={() => setCurrentView('memories')} className={`transition-colors ${currentView === 'memories' ? 'text-rose-500' : 'text-slate-400 hover:text-slate-600'}`}>
                <CameraIcon className="w-7 h-7" />
            </button>

            <button onClick={() => setCurrentView('settings')} className={`transition-colors ${currentView === 'settings' ? 'text-slate-800' : 'text-slate-400 hover:text-slate-600'}`}>
                <ListIcon className="w-7 h-7" />
            </button>
          </nav>
      </div>

      {/* Surprise Modal Overlay */}
      {showSurprise && surprisePlan && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-6 animate-fade-in">
          <div className="bg-white rounded-[2.5rem] p-8 w-full max-w-sm text-center shadow-2xl transform transition-all scale-100 relative overflow-hidden">
             {/* Decorative bg blobs */}
             <div className="absolute top-0 right-0 -mt-10 -mr-10 w-32 h-32 bg-blue-100 rounded-full blur-3xl"></div>
             <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-32 h-32 bg-pink-100 rounded-full blur-3xl"></div>

             <div className="w-24 h-24 bg-[#FFC4DD] rounded-full mx-auto flex items-center justify-center mb-6 animate-bounce shadow-lg shadow-pink-100">
                <SparklesIcon className="w-12 h-12 text-[#CC0066]" />
             </div>
             <h2 className="text-3xl font-black text-slate-800 mb-2 tracking-tight">¡El destino eligió!</h2>
             
             <div className="bg-white/80 backdrop-blur-sm p-6 rounded-3xl border border-slate-100 shadow-sm my-6 relative z-10">
                <h3 className="text-xl font-bold text-[#0077CC] mb-2">{surprisePlan.title}</h3>
                <div className="flex justify-center gap-2 mb-4">
                     <Badge>{surprisePlan.category}</Badge>
                     <Badge>{surprisePlan.duration}</Badge>
                </div>
                <p className="text-slate-500 text-sm leading-relaxed">{surprisePlan.note}</p>
             </div>

             <div className="flex flex-col gap-3 relative z-10">
                 <button 
                    onClick={() => setShowSurprise(false)}
                    className="w-full py-4 bg-slate-800 text-white rounded-2xl font-bold shadow-lg shadow-slate-200 hover:bg-slate-900 transition-colors"
                 >
                    ¡Vamos a hacerlo!
                 </button>
                 <button 
                    onClick={triggerSurprise}
                    className="w-full py-3 text-slate-400 font-bold hover:text-slate-600 transition-colors"
                 >
                    Probar otro
                 </button>
             </div>
          </div>
        </div>
      )}

      {/* Add Plan Modal */}
      {showAddPlanModal && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-slate-900/20 backdrop-blur-md sm:p-6 animate-fade-in">
          <div className="bg-white w-full max-w-lg rounded-t-[2.5rem] sm:rounded-[2.5rem] p-8 shadow-2xl h-[90vh] sm:h-auto overflow-y-auto">
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-black text-slate-800 tracking-tight">Nuevo Plan</h2>
                <button onClick={() => setShowAddPlanModal(false)} className="p-2 bg-slate-50 rounded-full hover:bg-slate-100 transition-colors">
                    <XIcon className="w-6 h-6 text-slate-400" />
                </button>
            </div>
            
            <div className="space-y-6">
                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Título</label>
                    <input 
                        type="text" 
                        value={newPlanTitle}
                        onChange={(e) => setNewPlanTitle(e.target.value)}
                        placeholder="Ej: Cenar en ese sitio nuevo..."
                        className="w-full text-xl font-medium p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-[#AEE2FF] outline-none transition-all placeholder:text-slate-300"
                    />
                </div>

                {/* Optional Scheduling */}
                <div className="bg-slate-50/50 p-5 rounded-3xl border border-slate-100">
                    <h3 className="text-xs font-bold text-[#0077CC] uppercase tracking-wide mb-4 flex items-center gap-2">
                        <ClockIcon className="w-4 h-4"/> Programar (Opcional)
                    </h3>
                    <div className="space-y-5">
                        <div>
                            <label className="block text-xs font-bold text-slate-400 mb-2 ml-1">Fecha y Hora</label>
                            <input 
                                type="datetime-local" 
                                value={newPlanDate}
                                onChange={(e) => setNewPlanDate(e.target.value)}
                                className="w-full p-3 bg-white rounded-2xl border-none shadow-sm text-sm font-medium focus:ring-2 focus:ring-[#AEE2FF] outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 mb-3 ml-1">Recordatorios</label>
                            <div className="flex flex-wrap gap-2">
                              {[
                                { val: 15, label: '15m' },
                                { val: 60, label: '1h' },
                                { val: 120, label: '2h' },
                                { val: 1440, label: '1d' }
                              ].map((opt) => (
                                <button
                                  key={opt.val}
                                  onClick={() => toggleSelection(opt.val, newPlanReminders, setNewPlanReminders)}
                                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${newPlanReminders.includes(opt.val) ? 'bg-[#AEE2FF] text-[#004477] shadow-md shadow-blue-100 scale-105' : 'bg-white text-slate-400 shadow-sm'}`}
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 ml-1">Categoría</label>
                    <div className="flex flex-wrap gap-2">
                        {['Comida', 'Cine', 'Lugares', 'Series', 'Compras', 'Rápido', 'Largo', 'Aventura', 'Finde'].map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setNewPlanCategory(cat as Category)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${newPlanCategory === cat ? 'bg-[#AEE2FF] text-[#004477] shadow-md shadow-blue-100 scale-105' : 'bg-slate-50 text-slate-500'}`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 ml-1">Duración</label>
                    <div className="flex flex-wrap gap-2">
                         {['30m', '1h', '2h', 'Tarde', 'Día'].map((dur) => (
                            <button
                                key={dur}
                                onClick={() => setNewPlanDuration(dur as Duration)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${newPlanDuration === dur ? 'bg-[#FFC4DD] text-[#CC0066] shadow-md shadow-pink-100 scale-105' : 'bg-slate-50 text-slate-500'}`}
                            >
                                {dur}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                     <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Notas</label>
                        <textarea 
                            value={newPlanNote}
                            onChange={(e) => setNewPlanNote(e.target.value)}
                            placeholder="Detalles..."
                            rows={1}
                            className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-[#AEE2FF] outline-none text-sm resize-none"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Etiquetas</label>
                        <input 
                            type="text" 
                            value={newPlanTags}
                            onChange={(e) => setNewPlanTags(e.target.value)}
                            placeholder="verano, noche..."
                            className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-[#AEE2FF] outline-none text-sm"
                        />
                    </div>
                </div>
                
                <div 
                    onClick={() => setNewPlanPriority(!newPlanPriority)}
                    className={`flex items-center gap-4 p-4 rounded-2xl border cursor-pointer transition-colors ${newPlanPriority ? 'bg-amber-50 border-amber-200' : 'bg-white border-slate-100'}`}
                >
                    <div className={`w-6 h-6 rounded-md flex items-center justify-center border transition-colors ${newPlanPriority ? 'bg-amber-400 border-amber-400' : 'border-slate-300'}`}>
                         {newPlanPriority && <StarIcon className="w-4 h-4 text-white fill-current" />}
                    </div>
                    <label className="text-sm font-bold text-slate-600 pointer-events-none">
                        Marcar como Prioridad
                    </label>
                </div>

                <div className="pt-4">
                    <button 
                        onClick={handleAddPlan}
                        disabled={!newPlanTitle.trim()}
                        className="w-full py-4 bg-slate-800 text-white rounded-2xl font-bold text-lg shadow-xl shadow-slate-200 hover:bg-slate-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95"
                    >
                        Guardar Plan
                    </button>
                </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Event Modal */}
      {showAddEventModal && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-slate-900/20 backdrop-blur-md sm:p-6 animate-fade-in">
          <div className="bg-white w-full max-w-lg rounded-t-[2.5rem] sm:rounded-[2.5rem] p-8 shadow-2xl h-[90vh] sm:h-auto overflow-y-auto">
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-black text-slate-800 tracking-tight">Nueva Fecha</h2>
                <button onClick={() => setShowAddEventModal(false)} className="p-2 bg-slate-50 rounded-full hover:bg-slate-100 transition-colors">
                    <XIcon className="w-6 h-6 text-slate-400" />
                </button>
            </div>
            
            <div className="space-y-6">
                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Título</label>
                    <input 
                        type="text" 
                        value={newEventTitle}
                        onChange={(e) => setNewEventTitle(e.target.value)}
                        placeholder="Ej: Aniversario..."
                        className="w-full text-xl font-medium p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-[#AEE2FF] outline-none transition-all placeholder:text-slate-300"
                    />
                </div>

                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Fecha</label>
                    <input 
                        type="date" 
                        value={newEventDate}
                        onChange={(e) => setNewEventDate(e.target.value)}
                        className="w-full text-lg p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-[#AEE2FF] outline-none"
                    />
                </div>

                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 ml-1">Tipo de Evento</label>
                    <div className="flex gap-2 p-1 bg-slate-50 rounded-2xl">
                        {(['reminder', 'date', 'anniversary'] as const).map(type => (
                            <button
                                key={type}
                                onClick={() => setNewEventType(type)}
                                className={`flex-1 py-3 rounded-xl text-xs font-bold capitalize transition-all shadow-sm ${newEventType === type ? 'bg-white text-slate-800 shadow-md' : 'bg-transparent text-slate-400 shadow-none'}`}
                            >
                                {type === 'reminder' ? 'Recordatorio' : type === 'date' ? 'Cita' : 'Aniversario'}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="bg-orange-50/50 p-5 rounded-3xl border border-orange-100">
                     <label className="block text-xs font-bold text-orange-400 uppercase tracking-wider mb-3 ml-1">Avisarme antes</label>
                     <div className="flex flex-wrap gap-2">
                        {[
                            { val: 1, label: '1 día' },
                            { val: 3, label: '3 días' },
                            { val: 7, label: '1 sem' },
                            { val: 30, label: '1 mes' }
                        ].map(opt => (
                            <button
                                key={opt.val}
                                onClick={() => toggleSelection(opt.val, newEventReminders, setNewEventReminders)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${newEventReminders.includes(opt.val) ? 'bg-[#FFC4DD] text-[#CC0066] shadow-md shadow-pink-100 scale-105' : 'bg-white text-slate-400 shadow-sm'}`}
                            >
                                {opt.label}
                            </button>
                        ))}
                     </div>
                </div>

                <div className="pt-4">
                    <button 
                        onClick={handleAddEvent}
                        disabled={!newEventTitle.trim() || !newEventDate}
                        className="w-full py-4 bg-slate-800 text-white rounded-2xl font-bold text-lg shadow-xl shadow-slate-200 hover:bg-slate-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95"
                    >
                        Guardar Evento
                    </button>
                </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Goal Modal */}
      {showAddGoalModal && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-slate-900/20 backdrop-blur-md sm:p-6 animate-fade-in">
            <div className="bg-white w-full max-w-lg rounded-t-[2.5rem] sm:rounded-[2.5rem] p-8 shadow-2xl h-[90vh] sm:h-auto overflow-y-auto">
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-3xl font-black text-slate-800 tracking-tight">Nuevo Sueño</h2>
                    <button onClick={() => setShowAddGoalModal(false)} className="p-2 bg-slate-50 rounded-full hover:bg-slate-100 transition-colors">
                        <XIcon className="w-6 h-6 text-slate-400" />
                    </button>
                </div>
                
                <div className="space-y-6">
                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Meta</label>
                        <input 
                            type="text" 
                            value={newGoalTitle}
                            onChange={(e) => setNewGoalTitle(e.target.value)}
                            placeholder="Ej: Comprar una casa..."
                            className="w-full text-xl font-medium p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-[#AEE2FF] outline-none transition-all placeholder:text-slate-300"
                        />
                    </div>

                    <div>
                         <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Pasos a seguir</label>
                         <div className="flex gap-2 mb-4">
                            <input 
                                type="text"
                                value={currentStepText}
                                onChange={(e) => setCurrentStepText(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && addStepToGoal()}
                                placeholder="Añadir paso..."
                                className="flex-1 p-3 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-[#AEE2FF] outline-none text-sm"
                            />
                            <button onClick={addStepToGoal} className="bg-slate-800 text-white p-3 rounded-2xl">
                                <PlusIcon className="w-5 h-5"/>
                            </button>
                         </div>
                         <div className="space-y-2">
                            {newGoalSteps.map((step, idx) => (
                                <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl">
                                    <span className="text-sm font-medium text-slate-700">{step}</span>
                                    <button 
                                        onClick={() => setNewGoalSteps(newGoalSteps.filter((_, i) => i !== idx))}
                                        className="text-slate-400 hover:text-red-500"
                                    >
                                        <TrashIcon className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                         </div>
                    </div>

                    <div className="pt-4">
                        <button 
                            onClick={handleAddGoal}
                            disabled={!newGoalTitle.trim()}
                            className="w-full py-4 bg-slate-800 text-white rounded-2xl font-bold text-lg shadow-xl shadow-slate-200 hover:bg-slate-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95"
                        >
                            Crear Meta
                        </button>
                    </div>
                </div>
            </div>
        </div>
      )}

      {/* Add Memory Modal (After Photo Select) */}
      {showAddMemoryModal && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-md sm:p-6 animate-fade-in">
            <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-6 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-32 bg-slate-100">
                    <img src={newMemoryImage} className="w-full h-full object-cover opacity-50 blur-xl" alt="blur bg" />
                </div>
                
                <div className="relative z-10 flex flex-col items-center -mt-4">
                    <div className="w-32 h-32 rounded-3xl overflow-hidden shadow-lg border-4 border-white mb-4">
                        <img src={newMemoryImage} className="w-full h-full object-cover" alt="preview" />
                    </div>
                    <h2 className="text-2xl font-black text-slate-800 mb-6">Nuevo Recuerdo</h2>
                    
                    <div className="w-full space-y-4">
                        <div>
                             <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Descripción</label>
                             <input 
                                type="text"
                                value={newMemoryDesc}
                                onChange={(e) => setNewMemoryDesc(e.target.value)}
                                placeholder="¿Qué momento fue?"
                                className="w-full p-3 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-[#FFC4DD] outline-none text-center font-medium"
                             />
                        </div>
                        <div>
                             <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Fecha</label>
                             <input 
                                type="text"
                                value={newMemoryDate}
                                onChange={(e) => setNewMemoryDate(e.target.value)}
                                className="w-full p-3 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-[#FFC4DD] outline-none text-center font-medium"
                             />
                        </div>
                    </div>

                    <div className="flex gap-3 w-full mt-8">
                         <button 
                            onClick={() => { setShowAddMemoryModal(false); setNewMemoryImage(''); }}
                            className="flex-1 py-3 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-colors"
                        >
                            Cancelar
                        </button>
                        <button 
                            onClick={handleSaveMemory}
                            className="flex-1 py-3 bg-[#FFC4DD] text-[#CC0066] font-bold rounded-2xl shadow-lg shadow-pink-100 hover:scale-105 transition-transform"
                        >
                            Guardar
                        </button>
                    </div>
                </div>
            </div>
        </div>
      )}

    </div>
  );
};

export default App;
