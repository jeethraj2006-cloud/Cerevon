import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getDoctorIcon } from "@/lib/doctor-icons";
import {
  Calendar,
  RefreshCw,
  X as XIcon,
  Siren,
  Microscope,
  Languages,
  Phone,
  MessageCircle,
  Stethoscope,
  Baby,
  Brain,
  HeartPulse,
  ArrowRight,
  Menu,
  User,
  Hash,
  CalendarDays,
  Building2,
  CalendarPlus,
  CalendarClock,
  CalendarX2,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Calendar as CalendarPicker } from "@/components/ui/calendar";
import cerevonLogo from "@/assets/cerevon-logo.png";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Toaster, toast } from "sonner";
import heroImg from "@/assets/clinic-hero.jpg";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Cerevon — Compassionate Care for Every Community" },
      {
        name: "description",
        content:
          "Book appointments, reach specialists, and access emergency care at Cerevon. Multilingual support and advanced diagnostics.",
      },
      { property: "og:title", content: "Cerevon" },
      {
        property: "og:description",
        content: "Compassionate, multilingual healthcare for every community.",
      },
    ],
  }),
  component: Home,
});

const specialists = [
  { name: "Dr. Amara Okafor", field: "Cardiology", icon: HeartPulse },
  { name: "Dr. Liam Chen", field: "Pediatrics", icon: Baby },
  { name: "Dr. Sofia Reyes", field: "Neurology", icon: Brain },
  { name: "Dr. Noah Whitaker", field: "Internal Medicine", icon: Stethoscope },
];

const departments = [
  "General Medicine",
  "Cardiology",
  "Pediatrics",
  "Neurology",
  "Diagnostics",
];

const footerContent = {
  "Privacy Policy": {
    title: "Privacy Policy",
    body: "Cerevon protects your personal and medical information in strict accordance with HIPAA and applicable data protection regulations. We collect only the data necessary to provide care, never sell information to third parties, and use encrypted systems for all patient records. You may request access, correction, or deletion of your data at any time by contacting our privacy office.",
  },
  "Terms of Service": {
    title: "Terms of Service",
    body: "By using Cerevon's services, you agree to provide accurate medical information, attend scheduled appointments or cancel with reasonable notice, and follow physician instructions. Our services do not replace emergency care — in life-threatening situations, call 911. All clinical decisions remain at the discretion of our licensed physicians.",
  },
  "Accessibility": {
    title: "Accessibility",
    body: "Every Cerevon facility is wheelchair accessible with adapted exam rooms, accessible restrooms, and reserved parking. We offer sign language interpreters, large-print materials, and assistive listening devices on request. Our website meets WCAG 2.1 AA standards. Please let us know how we can better support your visit.",
  },
  "Language Services": {
    title: "Language Services",
    body: "We provide free interpretation in over 12 languages including Spanish, Mandarin, Arabic, French, Vietnamese, Tagalog, Russian, Portuguese, Korean, Haitian Creole, Hindi, and ASL. In-person and video interpreters are available 24/7. Just request language support when booking — no documentation required.",
  },
  "Careers": {
    title: "Careers at Cerevon",
    body: "Join a community-first healthcare team that values compassion, equity, and clinical excellence. We're hiring physicians, nurses, medical assistants, interpreters, and support staff across all locations. Cerevon offers competitive pay, full benefits, continuing education stipends, and a workplace built on mutual respect. Send your CV to careers@cerevon.example.",
  },
} as const;

function Home() {
  const [navOpen, setNavOpen] = useState(false);
  const [bookOpen, setBookOpen] = useState(false);
  const [lookupOpen, setLookupOpen] = useState<null | "reschedule" | "cancel">(null);
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState<null | { id: string; name: string; field: string; icon_key: string; bio: string | null }>(null);
  const [bookDate, setBookDate] = useState<Date | undefined>(undefined);
  const [footerOpen, setFooterOpen] = useState<null | keyof typeof footerContent>(null);

  const { data: doctors } = useQuery({
    queryKey: ["public-doctors"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("doctors")
        .select("id,name,field,icon_key,bio")
        .eq("active", true)
        .order("display_order", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });
  const specialistsList = doctors && doctors.length > 0 ? doctors : specialists.map((s, i) => ({ id: String(i), name: s.name, field: s.field, icon_key: "Stethoscope", bio: null }));

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setNavOpen(false);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Toaster position="top-center" richColors />

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-3 py-3 sm:px-6 sm:py-4">
          <a href="#top" className="flex items-center gap-2 text-lg font-bold tracking-tight text-primary">
            <img src={cerevonLogo} alt="Cerevon logo" className="h-10 w-10 object-contain sm:h-14 sm:w-14" />
            <span className="hidden sm:inline">Cerevon</span>
          </a>
          <nav className="hidden items-center gap-8 text-sm font-medium text-muted-foreground md:flex">
            <button onClick={() => scrollTo("services")} className="hover:text-primary">Services</button>
            <button onClick={() => scrollTo("about")} className="hover:text-primary">About Us</button>
            <button onClick={() => scrollTo("specialists")} className="hover:text-primary">Specialists</button>
            <button onClick={() => scrollTo("contact")} className="hover:text-primary">Contact</button>
          </nav>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setEmergencyOpen(true)}
              size="icon"
              className="h-9 w-9 rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90 md:h-auto md:w-auto md:px-5 md:py-2"
              aria-label="Emergency Care"
            >
              <Siren className="h-4 w-4" />
              <span className="hidden md:inline">Emergency Care</span>
            </Button>
            <button
              className="md:hidden"
              onClick={() => setNavOpen((v) => !v)}
              aria-label="Menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
        {navOpen && (
          <div className="border-t border-border bg-background md:hidden">
            <div className="flex flex-col px-4 py-3 text-sm">
              <button className="py-2 text-left" onClick={() => scrollTo("services")}>Services</button>
              <button className="py-2 text-left" onClick={() => scrollTo("about")}>About Us</button>
              <button className="py-2 text-left" onClick={() => scrollTo("specialists")}>Specialists</button>
              <button className="py-2 text-left" onClick={() => scrollTo("contact")}>Contact</button>
            </div>
          </div>
        )}
      </header>

      {/* Hero */}
      <section id="top" className="relative isolate overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src={heroImg}
            alt="Bright modern clinic interior"
            className="h-full w-full object-cover"
            width={1920}
            height={1280}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/30 to-background/85" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 pb-20 pt-12 sm:px-6 lg:pb-28 lg:pt-20">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
            <div>
              <h1 className="text-4xl font-bold leading-tight tracking-tight text-primary sm:text-5xl lg:text-6xl">
                Compassionate Care for
                <br /> Every Community
              </h1>
              <div className="mt-8 max-w-md rounded-2xl bg-card/70 p-5 text-sm italic text-muted-foreground shadow-sm ring-1 ring-border/60 backdrop-blur">
                "Everyone deserves respectful, compassionate healthcare —
                regardless of background, language, identity, or immigration
                status."
              </div>
            </div>

            {/* Action cards */}
            <div id="booking" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <button
                onClick={() => setBookOpen(true)}
                className="col-span-1 rounded-2xl bg-card/85 p-5 text-left shadow-md ring-1 ring-border/60 backdrop-blur transition hover:-translate-y-0.5 hover:shadow-lg sm:col-span-2"
              >
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 text-accent">
                  <Calendar className="h-5 w-5" />
                </div>
                <div className="font-semibold text-primary">Book New Appointment</div>
                <div className="text-sm text-muted-foreground">Schedule your next visit</div>
              </button>

              <button
                onClick={() => setLookupOpen("reschedule")}
                className="group rounded-2xl bg-card/85 p-5 text-left shadow-md ring-1 ring-border/60 backdrop-blur transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 text-accent transition group-hover:bg-accent/15">
                  <CalendarClock className="h-5 w-5" />
                </div>
                <div className="font-semibold text-primary">Reschedule</div>
                <div className="text-sm text-muted-foreground">Pick a new time</div>
              </button>

              <button
                onClick={() => setLookupOpen("cancel")}
                className="group rounded-2xl bg-card/85 p-5 text-left shadow-md ring-1 ring-border/60 backdrop-blur transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-destructive/10 text-destructive transition group-hover:bg-destructive/15">
                  <CalendarX2 className="h-5 w-5" />
                </div>
                <div className="font-semibold text-primary">Cancel</div>
                <div className="text-sm text-muted-foreground">Release your slot</div>
              </button>

            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <ServiceCard
            icon={<Microscope className="h-5 w-5" />}
            title="Advanced Diagnostics"
            desc="Precise care powered by state-of-the-art technology, providing clarity when you need it most."
          />
          <ServiceCard
            icon={<Languages className="h-5 w-5" />}
            title="Multilingual Support"
            desc="Care that speaks your language. We offer comprehensive services in over 12+ languages."
          />
        </div>
      </section>

      {/* About */}
      <section id="about" className="bg-secondary/40 py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="text-3xl font-bold text-primary sm:text-4xl">About Cerevon</h2>
          <p className="mt-4 text-muted-foreground">
            Cerevon is a community-first healthcare group bringing
            world-class diagnostics, compassionate specialists, and multilingual
            care to every patient who walks through our doors. We believe
            healthcare should be accessible, respectful, and human — always.
          </p>
        </div>
      </section>

      {/* Specialists */}
      <section id="specialists" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 className="text-3xl font-bold text-primary sm:text-4xl">Our Specialists</h2>
        <p className="mt-2 text-muted-foreground">Meet the doctors guiding your care.</p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {specialistsList.map((s) => {
            const Icon = getDoctorIcon(s.icon_key);
            return (
              <div
                key={s.id}
                className="group rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <Icon className="h-6 w-6" />
                </div>
                <div className="font-semibold text-primary">{s.name}</div>
                <div className="text-sm text-muted-foreground">{s.field}</div>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4 w-full"
                  onClick={() => setProfileOpen(s)}
                >
                  View Profile
                </Button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="bg-secondary/40 py-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-3">
          <div>
            <h2 className="text-3xl font-bold text-primary sm:text-4xl">Get in touch</h2>
            <p className="mt-2 text-muted-foreground">
              We're here for you — call us, message us, or ask a doctor directly.
            </p>
          </div>
          <div className="space-y-4">
            <a
              href="tel:+15551234567"
              className="flex items-center gap-4 rounded-xl bg-card p-4 shadow-sm ring-1 ring-border hover:bg-accent/5"
            >
              <Phone className="h-5 w-5 text-accent" />
              <div>
                <div className="text-xs text-muted-foreground">Landline</div>
                <div className="font-semibold text-primary">+1 (555) 123-4567</div>
              </div>
            </a>
            <a
              href="https://wa.me/15559876543"
              target="_blank"
              rel="noreferrer"
              className="flex items-start gap-4 rounded-xl bg-card p-4 shadow-sm ring-1 ring-border hover:bg-accent/5"
            >
              <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              <div>
                <div className="text-xs text-muted-foreground">WhatsApp</div>
                <div className="font-semibold text-primary">+1 (555) 987-6543</div>
                <div className="mt-1 text-xs text-muted-foreground">
                  To book an appointment through WhatsApp, use this number
                </div>
              </div>
            </a>
          </div>
          <div className="rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-accent">
              Ask a Doctor
            </div>
            <h3 className="text-xl font-bold text-primary">
              Request to Ask a Doctor Personally
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              For emergency medical inquiries, send us your question and a
              physician will respond personally.
            </p>
            <Button className="mt-4 w-full" onClick={() => setAskOpen(true)}>
              Send a Question <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-background">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="font-semibold text-primary">Cerevon</div>
          <nav className="flex flex-wrap gap-x-6 gap-y-2">
            {(Object.keys(footerContent) as (keyof typeof footerContent)[]).map((k) => (
              <button
                key={k}
                onClick={() => setFooterOpen(k)}
                className="hover:text-accent"
              >
                {k}
              </button>
            ))}
          </nav>
          <div>© 2024 Cerevon Group. All rights reserved.</div>
        </div>
      </footer>

      {/* --------- Dialogs --------- */}

      {/* Book appointment */}
      <Dialog open={bookOpen} onOpenChange={(o) => { setBookOpen(o); if (!o) setBookDate(undefined); }}>
        <DialogContent className="sm:max-w-md overflow-hidden p-0">
          <div className="bg-gradient-to-br from-primary to-primary/80 px-6 pb-5 pt-6 text-primary-foreground">
            <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary-foreground/15 ring-1 ring-primary-foreground/20">
              <CalendarPlus className="h-5 w-5" />
            </div>
            <DialogHeader className="space-y-1 text-left">
              <DialogTitle className="text-xl text-primary-foreground">Book a New Appointment</DialogTitle>
              <DialogDescription className="text-primary-foreground/80">
                Fill in your details — we'll confirm by phone or WhatsApp.
              </DialogDescription>
            </DialogHeader>
          </div>
          <form
            className="space-y-4 px-6 pb-6 pt-5"
            onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const { data, error } = await supabase
                .from("appointments")
                .insert({
                  patient_name: String(fd.get("name") ?? ""),
                  department: String(fd.get("department") ?? ""),
                  appointment_date: String(fd.get("date") ?? ""),
                })
                .select("code")
                .single();
              if (error) { toast.error(error.message); return; }
              toast.success(`Appointment requested for ${fd.get("name")}`, {
                description: `Confirmation ID: ${data?.code}`,
              });
              setBookOpen(false);
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="name">Patient Name</Label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="name" name="name" placeholder="Jane Doe" required className="pl-9" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="date">Preferred Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    id="date"
                    type="button"
                    variant="outline"
                    className={cn(
                      "w-full justify-start font-normal",
                      !bookDate && "text-muted-foreground",
                    )}
                  >
                    <CalendarDays className="h-4 w-4 text-muted-foreground" />
                    {bookDate ? format(bookDate, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarPicker
                    mode="single"
                    selected={bookDate}
                    onSelect={setBookDate}
                    disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0))}
                    initialFocus
                    className={cn("p-3 pointer-events-auto")}
                  />
                </PopoverContent>
              </Popover>
              <input type="hidden" name="date" value={bookDate ? format(bookDate, "yyyy-MM-dd") : ""} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dept">Department</Label>
              <div className="relative">
                <Building2 className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Select name="department" required>
                  <SelectTrigger id="dept" className="pl-9">
                    <SelectValue placeholder="Select a department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" className="w-full">
                <CheckCircle2 className="h-4 w-4" /> Confirm Booking
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Lookup (reschedule / cancel) */}
      <Dialog open={lookupOpen !== null} onOpenChange={(o) => !o && setLookupOpen(null)}>
        <DialogContent className="sm:max-w-md overflow-hidden p-0">
          <div
            className={
              "px-6 pb-5 pt-6 text-primary-foreground " +
              (lookupOpen === "cancel"
                ? "bg-gradient-to-br from-destructive to-destructive/80"
                : "bg-gradient-to-br from-primary to-primary/80")
            }
          >
            <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary-foreground/15 ring-1 ring-primary-foreground/20">
              {lookupOpen === "cancel" ? (
                <CalendarX2 className="h-5 w-5" />
              ) : (
                <CalendarClock className="h-5 w-5" />
              )}
            </div>
            <DialogHeader className="space-y-1 text-left">
              <DialogTitle className="text-xl text-primary-foreground">
                {lookupOpen === "cancel" ? "Cancel Appointment" : "Reschedule Appointment"}
              </DialogTitle>
              <DialogDescription className="text-primary-foreground/80">
                Enter your appointment ID to {lookupOpen === "cancel" ? "cancel" : "reschedule"} it.
              </DialogDescription>
            </DialogHeader>
          </div>
          <form
            className="space-y-4 px-6 pb-6 pt-5"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const apptId = fd.get("apptId");
              if (lookupOpen === "cancel") {
                toast.success(`Appointment ${apptId} cancelled`);
              } else {
                toast.success(`Appointment ${apptId} rescheduled`, {
                  description: `New date: ${fd.get("newDate")}`,
                });
              }
              setLookupOpen(null);
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="apptId">Appointment ID</Label>
              <div className="relative">
                <Hash className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="apptId" name="apptId" placeholder="AC-XXXXXX" required className="pl-9 font-mono tracking-wider" />
              </div>
            </div>
            {lookupOpen === "reschedule" && (
              <div className="space-y-2">
                <Label htmlFor="newDate">New Date</Label>
                <div className="relative">
                  <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input id="newDate" name="newDate" type="date" required className="pl-9" />
                </div>
              </div>
            )}
            {lookupOpen === "cancel" && (
              <div className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-xs text-destructive">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>This action can't be undone. Your time slot will be released.</span>
              </div>
            )}
            <DialogFooter>
              <Button
                type="submit"
                variant={lookupOpen === "cancel" ? "destructive" : "default"}
                className="w-full"
              >
                {lookupOpen === "cancel" ? (
                  <><CalendarX2 className="h-4 w-4" /> Confirm Cancellation</>
                ) : (
                  <><CheckCircle2 className="h-4 w-4" /> Confirm Reschedule</>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Emergency multi-step */}
      <EmergencyDialog open={emergencyOpen} onOpenChange={setEmergencyOpen} />

      {/* Ask a doctor */}
      <Dialog open={askOpen} onOpenChange={setAskOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-primary">Ask a Doctor Personally</DialogTitle>
            <DialogDescription>
              For emergency medical inquiries. A physician will respond as soon as possible.
            </DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              toast.success("Question sent to our medical team");
              setAskOpen(false);
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="askName">Patient's Full Name</Label>
              <Input id="askName" placeholder="Jane Doe" required />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="askEmail">Email Address</Label>
                <Input id="askEmail" type="email" placeholder="you@example.com" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="askPhone">Phone Number</Label>
                <Input id="askPhone" type="tel" placeholder="+1 (555) 000-0000" required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="askMsg">Medical Doubts, Symptoms & Requests</Label>
              <Textarea
                id="askMsg"
                rows={6}
                placeholder="Describe your medical doubts, current symptoms, and any specific requests for the doctor..."
                required
              />
            </div>
            <DialogFooter>
              <Button type="submit" className="w-full">
                Submit <ArrowRight className="h-4 w-4" />
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Specialist profile */}
      <Dialog open={profileOpen !== null} onOpenChange={(o) => !o && setProfileOpen(null)}>
        <DialogContent>
          {profileOpen && (
            <>
              <DialogHeader>
                <DialogTitle>{profileOpen.name}</DialogTitle>
                <DialogDescription>{profileOpen.field} Specialist</DialogDescription>
              </DialogHeader>
              <p className="text-sm text-muted-foreground">
                {profileOpen.name} is a board-certified specialist in{" "}
                {profileOpen.field.toLowerCase()} with over a decade of clinical
                experience. Patients can book consultations or follow-ups
                directly through Cerevon.
              </p>
              <DialogFooter>
                <Button
                  className="w-full"
                  onClick={() => {
                    setProfileOpen(null);
                    setBookOpen(true);
                  }}
                >
                  Book with {profileOpen.name.split(" ")[1]}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Footer info dialog */}
      <Dialog open={footerOpen !== null} onOpenChange={(o) => !o && setFooterOpen(null)}>
        <DialogContent className="sm:max-w-lg">
          {footerOpen && (
            <>
              <DialogHeader>
                <DialogTitle className="text-primary">{footerContent[footerOpen].title}</DialogTitle>
              </DialogHeader>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {footerContent[footerOpen].body}
              </p>
              <DialogFooter>
                <Button variant="outline" className="w-full" onClick={() => setFooterOpen(null)}>
                  Close
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ServiceCard({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="rounded-2xl bg-card/85 p-6 shadow-md ring-1 ring-border/60 backdrop-blur">
      <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 text-accent">
        {icon}
      </div>
      <h3 className="font-semibold text-primary">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
    </div>
  );
}

function EmergencyDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const [issue, setIssue] = useState("");

  const reset = () => {
    setIssue("");
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) reset();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <Siren className="h-5 w-5" /> Emergency Care
          </DialogTitle>
          <DialogDescription>
            Tell us briefly what's happening so we can route you fastest.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!issue.trim()) return;
            window.location.href = "tel:+15551234567";
          }}
        >
          <Textarea
            autoFocus
            rows={4}
            value={issue}
            onChange={(e) => setIssue(e.target.value)}
            placeholder="Describe the patient's immediate issue..."
            required
          />
          <div className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
            For life-threatening emergencies, dial 911 immediately.
          </div>
          <DialogFooter>
            <Button type="submit" variant="destructive" className="w-full">
              <Phone className="h-4 w-4" /> Call Clinic Now
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
