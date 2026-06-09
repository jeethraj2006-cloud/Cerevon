import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { listAdmins, addAdminByEmail, removeAdmin } from "@/lib/admins.functions";
import { listAccessRequests, approveAccessRequest, rejectAccessRequest } from "@/lib/admin-requests.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Toaster, toast } from "sonner";
import {
  ShieldAlert,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  RefreshCw,
  Check,
  X,
  Clock,
} from "lucide-react";
import { DOCTOR_ICON_KEYS } from "@/lib/doctor-icons";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin Dashboard — Cerevon" }, { name: "robots", content: "noindex" }] }),
  component: AdminPage,
});

type AuthState = "loading" | "unauthenticated" | "pending" | "rejected" | "not-admin" | "admin";

function AdminPage() {
  const navigate = useNavigate();
  const [state, setState] = useState<AuthState>("loading");
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const check = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        if (mounted) setState("unauthenticated");
        return;
      }
      if (mounted) setEmail(session.user.email ?? null);
      const [{ data: roles }, { data: req }] = await Promise.all([
        supabase.from("user_roles").select("role").eq("user_id", session.user.id),
        supabase
          .from("admin_access_requests")
          .select("status")
          .eq("user_id", session.user.id)
          .maybeSingle(),
      ]);
      const isAdmin = (roles ?? []).some((r) => r.role === "admin");
      if (!mounted) return;
      if (isAdmin) {
        setState("admin");
      } else if (req?.status === "pending") {
        setState("pending");
      } else if (req?.status === "rejected") {
        setState("rejected");
      } else {
        setState("not-admin");
      }
    };
    check();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => check());
    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (state === "unauthenticated") navigate({ to: "/admin-login" });
  }, [state, navigate]);

  const logout = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/admin-login" });
  };

  if (state === "loading" || state === "unauthenticated") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (state === "pending") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-secondary/30 px-4">
        <div className="max-w-md rounded-2xl bg-card p-8 text-center shadow-lg ring-1 ring-border">
          <Clock className="mx-auto h-10 w-10 text-amber-500" />
          <h1 className="mt-3 text-lg font-bold text-primary">Approval pending</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your admin access request is awaiting approval. You'll be able to sign in once an
            existing admin approves your account.
          </p>
          <Button variant="outline" className="mt-4" onClick={logout}>Sign out</Button>
        </div>
      </div>
    );
  }

  if (state === "rejected") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-secondary/30 px-4">
        <div className="max-w-md rounded-2xl bg-card p-8 text-center shadow-lg ring-1 ring-border">
          <ShieldAlert className="mx-auto h-10 w-10 text-destructive" />
          <h1 className="mt-3 text-lg font-bold text-primary">Access denied</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your admin access request was rejected. Please contact an existing admin for assistance.
          </p>
          <Button variant="outline" className="mt-4" onClick={logout}>Sign out</Button>
        </div>
      </div>
    );
  }

  if (state === "not-admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-secondary/30 px-4">
        <div className="max-w-md rounded-2xl bg-card p-8 text-center shadow-lg ring-1 ring-border">
          <ShieldAlert className="mx-auto h-10 w-10 text-destructive" />
          <h1 className="mt-3 text-lg font-bold text-primary">Not authorized</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your account does not have admin access. Contact an existing admin to be granted access.
          </p>
          <Button variant="outline" className="mt-4" onClick={logout}>Sign out</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary/20">
      <Toaster position="top-center" richColors />
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div>
            <div className="text-lg font-bold text-primary">Cerevon Admin</div>
            <div className="text-xs text-muted-foreground">{email}</div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link to="/">View website</Link>
            </Button>
            <Button variant="outline" size="sm" onClick={logout}>
              <LogOut className="h-4 w-4" /> Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Tabs defaultValue="appointments" className="w-full">
          <TabsList className="mb-6 flex w-full flex-wrap gap-1 bg-background p-1 sm:h-10 sm:flex-nowrap">
            <TabsTrigger value="appointments">Appointments</TabsTrigger>
            <TabsTrigger value="questions">Doctor Questions</TabsTrigger>
            <TabsTrigger value="doctors">Doctors</TabsTrigger>
            <TabsTrigger value="contacts">Contact Requests</TabsTrigger>
            <TabsTrigger value="settings">Clinic Settings</TabsTrigger>
            <TabsTrigger value="admins">Admins</TabsTrigger>
            <TabsTrigger value="requests">Approval Requests</TabsTrigger>
          </TabsList>

          <TabsContent value="appointments"><AppointmentsTab /></TabsContent>
          <TabsContent value="questions"><QuestionsTab /></TabsContent>
          <TabsContent value="doctors"><DoctorsTab /></TabsContent>
          <TabsContent value="contacts"><ContactsTab /></TabsContent>
          <TabsContent value="settings"><SettingsTab /></TabsContent>
          <TabsContent value="admins"><AdminsTab /></TabsContent>
          <TabsContent value="requests"><RequestsTab /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

/* ---------------- Shared ---------------- */

function SectionShell({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-background p-6 shadow-sm ring-1 ring-border">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-primary">{title}</h2>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
        <div className="flex gap-2">{actions}</div>
      </div>
      {children}
    </div>
  );
}

function useTable<T>(key: string, table: string, orderBy = "created_at", asc = false) {
  return useQuery({
    queryKey: [key],
    queryFn: async () => {
      const { data, error } = await supabase
        .from(table as never)
        .select("*")
        .order(orderBy, { ascending: asc });
      if (error) throw error;
      return (data ?? []) as T[];
    },
  });
}

/* ---------------- Appointments ---------------- */

type Appointment = {
  id: string;
  code: string;
  patient_name: string;
  phone: string | null;
  email: string | null;
  department: string;
  appointment_date: string;
  status: string;
  notes: string | null;
  created_at: string;
};

function AppointmentsTab() {
  const qc = useQueryClient();
  const { data, isLoading, refetch } = useTable<Appointment>("appointments", "appointments", "appointment_date", false);
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [creating, setCreating] = useState(false);

  const del = async (id: string) => {
    if (!confirm("Delete this appointment?")) return;
    const { error } = await supabase.from("appointments").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    qc.invalidateQueries({ queryKey: ["appointments"] });
  };

  return (
    <SectionShell
      title="Appointments"
      description="Bookings submitted from the public website."
      actions={
        <>
          <Button variant="outline" size="sm" onClick={() => refetch()}><RefreshCw className="h-4 w-4" /></Button>
          <Button size="sm" onClick={() => setCreating(true)}><Plus className="h-4 w-4" /> New</Button>
        </>
      }
    >
      {isLoading ? (
        <Loader2 className="mx-auto my-8 h-6 w-6 animate-spin text-muted-foreground" />
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data ?? []).map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="font-mono text-xs">{a.code}</TableCell>
                  <TableCell className="font-medium">{a.patient_name}</TableCell>
                  <TableCell>{a.department}</TableCell>
                  <TableCell>{a.appointment_date}</TableCell>
                  <TableCell><StatusBadge value={a.status} /></TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {a.phone ?? ""}{a.phone && a.email ? " · " : ""}{a.email ?? ""}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => setEditing(a)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="sm" onClick={() => del(a.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </TableCell>
                </TableRow>
              ))}
              {!data?.length && (
                <TableRow><TableCell colSpan={7} className="py-8 text-center text-sm text-muted-foreground">No appointments yet.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      <AppointmentDialog
        open={creating || !!editing}
        record={editing}
        onClose={() => { setCreating(false); setEditing(null); }}
      />
    </SectionShell>
  );
}

function AppointmentDialog({
  open, record, onClose,
}: { open: boolean; record: Appointment | null; onClose: () => void }) {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    patient_name: "", phone: "", email: "", department: "", appointment_date: "", status: "pending", notes: "",
  });

  useEffect(() => {
    if (record) {
      setForm({
        patient_name: record.patient_name,
        phone: record.phone ?? "",
        email: record.email ?? "",
        department: record.department,
        appointment_date: record.appointment_date,
        status: record.status,
        notes: record.notes ?? "",
      });
    } else {
      setForm({ patient_name: "", phone: "", email: "", department: "", appointment_date: "", status: "pending", notes: "" });
    }
  }, [record, open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...form, phone: form.phone || null, email: form.email || null, notes: form.notes || null };
    const { error } = record
      ? await supabase.from("appointments").update(payload).eq("id", record.id)
      : await supabase.from("appointments").insert(payload);
    if (error) return toast.error(error.message);
    toast.success(record ? "Updated" : "Created");
    qc.invalidateQueries({ queryKey: ["appointments"] });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>{record ? "Edit Appointment" : "New Appointment"}</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <Field label="Patient name"><Input required value={form.patient_name} onChange={(e) => setForm({ ...form, patient_name: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Phone"><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
            <Field label="Email"><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
          </div>
          <Field label="Department"><Input required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></Field>
          <Field label="Date"><Input type="date" required value={form.appointment_date} onChange={(e) => setForm({ ...form, appointment_date: e.target.value })} /></Field>
          <Field label="Status">
            <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Notes"><Textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
          <DialogFooter><Button type="submit" className="w-full">{record ? "Save" : "Create"}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Questions ---------------- */

type Question = { id: string; patient_name: string; email: string; phone: string | null; message: string; status: string; response: string | null; created_at: string };

function QuestionsTab() {
  const qc = useQueryClient();
  const { data, isLoading, refetch } = useTable<Question>("questions", "doctor_questions");
  const [editing, setEditing] = useState<Question | null>(null);
  const [creating, setCreating] = useState(false);

  const del = async (id: string) => {
    if (!confirm("Delete this question?")) return;
    const { error } = await supabase.from("doctor_questions").delete().eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["questions"] });
  };

  return (
    <SectionShell
      title="Doctor Questions"
      description="Patient questions submitted via 'Ask a Doctor'."
      actions={
        <>
          <Button variant="outline" size="sm" onClick={() => refetch()}><RefreshCw className="h-4 w-4" /></Button>
          <Button size="sm" onClick={() => setCreating(true)}><Plus className="h-4 w-4" /> New</Button>
        </>
      }
    >
      {isLoading ? <Loader2 className="mx-auto my-8 h-6 w-6 animate-spin text-muted-foreground" /> : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow>
              <TableHead>Patient</TableHead><TableHead>Contact</TableHead><TableHead>Message</TableHead><TableHead>Status</TableHead><TableHead>Date</TableHead><TableHead className="text-right">Actions</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {(data ?? []).map((q) => (
                <TableRow key={q.id}>
                  <TableCell className="font-medium">{q.patient_name}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{q.email}<br />{q.phone}</TableCell>
                  <TableCell className="max-w-md truncate text-sm">{q.message}</TableCell>
                  <TableCell><StatusBadge value={q.status} /></TableCell>
                  <TableCell className="text-xs">{new Date(q.created_at).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => setEditing(q)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="sm" onClick={() => del(q.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </TableCell>
                </TableRow>
              ))}
              {!data?.length && <TableRow><TableCell colSpan={6} className="py-8 text-center text-sm text-muted-foreground">No questions yet.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </div>
      )}

      <QuestionDialog open={creating || !!editing} record={editing} onClose={() => { setCreating(false); setEditing(null); }} />
    </SectionShell>
  );
}

function QuestionDialog({ open, record, onClose }: { open: boolean; record: Question | null; onClose: () => void }) {
  const qc = useQueryClient();
  const [form, setForm] = useState({ patient_name: "", email: "", phone: "", message: "", status: "new", response: "" });

  useEffect(() => {
    if (record) setForm({ patient_name: record.patient_name, email: record.email, phone: record.phone ?? "", message: record.message, status: record.status, response: record.response ?? "" });
    else setForm({ patient_name: "", email: "", phone: "", message: "", status: "new", response: "" });
  }, [record, open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...form, phone: form.phone || null, response: form.response || null };
    const { error } = record
      ? await supabase.from("doctor_questions").update(payload).eq("id", record.id)
      : await supabase.from("doctor_questions").insert(payload);
    if (error) return toast.error(error.message);
    toast.success(record ? "Updated" : "Created");
    qc.invalidateQueries({ queryKey: ["questions"] });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>{record ? "Edit Question" : "New Question"}</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <Field label="Patient name"><Input required value={form.patient_name} onChange={(e) => setForm({ ...form, patient_name: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Email"><Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
            <Field label="Phone"><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
          </div>
          <Field label="Message"><Textarea required rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></Field>
          <Field label="Status">
            <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="new">New</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="answered">Answered</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Response"><Textarea rows={3} value={form.response} onChange={(e) => setForm({ ...form, response: e.target.value })} /></Field>
          <DialogFooter><Button type="submit" className="w-full">{record ? "Save" : "Create"}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Doctors ---------------- */

type Doctor = {
  id: string;
  name: string;
  field: string;
  icon_key: string;
  bio: string | null;
  photo_url: string | null;
  display_order: number;
  active: boolean;
};

function DoctorsTab() {
  const qc = useQueryClient();
  const { data, isLoading, refetch } = useTable<Doctor>("doctors-admin", "doctors", "display_order", true);
  const [editing, setEditing] = useState<Doctor | null>(null);
  const [creating, setCreating] = useState(false);

  const del = async (id: string) => {
    if (!confirm("Delete this doctor? This is permanent.")) return;
    const { error } = await supabase.from("doctors").delete().eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["doctors-admin"] });
    qc.invalidateQueries({ queryKey: ["public-doctors"] });
  };

  return (
    <SectionShell
      title="Doctors"
      description="These appear on the public Specialists section automatically."
      actions={
        <>
          <Button variant="outline" size="sm" onClick={() => refetch()}><RefreshCw className="h-4 w-4" /></Button>
          <Button size="sm" onClick={() => setCreating(true)}><Plus className="h-4 w-4" /> Add Doctor</Button>
        </>
      }
    >
      {isLoading ? <Loader2 className="mx-auto my-8 h-6 w-6 animate-spin text-muted-foreground" /> : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow>
              <TableHead>Order</TableHead><TableHead>Name</TableHead><TableHead>Field</TableHead><TableHead>Icon</TableHead><TableHead>Active</TableHead><TableHead className="text-right">Actions</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {(data ?? []).map((d) => (
                <TableRow key={d.id}>
                  <TableCell>{d.display_order}</TableCell>
                  <TableCell className="font-medium">{d.name}</TableCell>
                  <TableCell>{d.field}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{d.icon_key}</TableCell>
                  <TableCell>{d.active ? "Yes" : "No"}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => setEditing(d)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="sm" onClick={() => del(d.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </TableCell>
                </TableRow>
              ))}
              {!data?.length && <TableRow><TableCell colSpan={6} className="py-8 text-center text-sm text-muted-foreground">No doctors. Add one to populate the website.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </div>
      )}

      <DoctorDialog open={creating || !!editing} record={editing} onClose={() => { setCreating(false); setEditing(null); }} />
    </SectionShell>
  );
}

function DoctorDialog({ open, record, onClose }: { open: boolean; record: Doctor | null; onClose: () => void }) {
  const qc = useQueryClient();
  const [form, setForm] = useState({ name: "", field: "", icon_key: "Stethoscope", bio: "", photo_url: "", display_order: 0, active: true });

  useEffect(() => {
    if (record) setForm({ name: record.name, field: record.field, icon_key: record.icon_key, bio: record.bio ?? "", photo_url: record.photo_url ?? "", display_order: record.display_order, active: record.active });
    else setForm({ name: "", field: "", icon_key: "Stethoscope", bio: "", photo_url: "", display_order: 0, active: true });
  }, [record, open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...form, bio: form.bio || null, photo_url: form.photo_url || null };
    const { error } = record
      ? await supabase.from("doctors").update(payload).eq("id", record.id)
      : await supabase.from("doctors").insert(payload);
    if (error) return toast.error(error.message);
    toast.success(record ? "Updated" : "Created");
    qc.invalidateQueries({ queryKey: ["doctors-admin"] });
    qc.invalidateQueries({ queryKey: ["public-doctors"] });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>{record ? "Edit Doctor" : "New Doctor"}</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <Field label="Name"><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Field / Specialty"><Input required value={form.field} onChange={(e) => setForm({ ...form, field: e.target.value })} /></Field>
          <Field label="Icon">
            <Select value={form.icon_key} onValueChange={(v) => setForm({ ...form, icon_key: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {DOCTOR_ICON_KEYS.map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Photo URL (optional)"><Input value={form.photo_url} onChange={(e) => setForm({ ...form, photo_url: e.target.value })} /></Field>
          <Field label="Bio"><Textarea rows={4} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Display order"><Input type="number" value={form.display_order} onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })} /></Field>
            <Field label="Active">
              <Select value={form.active ? "yes" : "no"} onValueChange={(v) => setForm({ ...form, active: v === "yes" })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="yes">Yes</SelectItem>
                  <SelectItem value="no">No</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>
          <DialogFooter><Button type="submit" className="w-full">{record ? "Save" : "Create"}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Contacts ---------------- */

type Contact = { id: string; name: string; email: string | null; phone: string | null; subject: string | null; message: string; status: string; created_at: string };

function ContactsTab() {
  const qc = useQueryClient();
  const { data, isLoading, refetch } = useTable<Contact>("contacts", "contact_requests");
  const [editing, setEditing] = useState<Contact | null>(null);
  const [creating, setCreating] = useState(false);

  const del = async (id: string) => {
    if (!confirm("Delete this contact request?")) return;
    const { error } = await supabase.from("contact_requests").delete().eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["contacts"] });
  };

  return (
    <SectionShell
      title="Contact Requests"
      actions={
        <>
          <Button variant="outline" size="sm" onClick={() => refetch()}><RefreshCw className="h-4 w-4" /></Button>
          <Button size="sm" onClick={() => setCreating(true)}><Plus className="h-4 w-4" /> New</Button>
        </>
      }
    >
      {isLoading ? <Loader2 className="mx-auto my-8 h-6 w-6 animate-spin text-muted-foreground" /> : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow>
              <TableHead>Name</TableHead><TableHead>Contact</TableHead><TableHead>Subject</TableHead><TableHead>Message</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {(data ?? []).map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{c.email}<br />{c.phone}</TableCell>
                  <TableCell>{c.subject}</TableCell>
                  <TableCell className="max-w-md truncate text-sm">{c.message}</TableCell>
                  <TableCell><StatusBadge value={c.status} /></TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => setEditing(c)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="sm" onClick={() => del(c.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </TableCell>
                </TableRow>
              ))}
              {!data?.length && <TableRow><TableCell colSpan={6} className="py-8 text-center text-sm text-muted-foreground">No contact requests.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </div>
      )}

      <ContactDialog open={creating || !!editing} record={editing} onClose={() => { setCreating(false); setEditing(null); }} />
    </SectionShell>
  );
}

function ContactDialog({ open, record, onClose }: { open: boolean; record: Contact | null; onClose: () => void }) {
  const qc = useQueryClient();
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "", status: "new" });

  useEffect(() => {
    if (record) setForm({ name: record.name, email: record.email ?? "", phone: record.phone ?? "", subject: record.subject ?? "", message: record.message, status: record.status });
    else setForm({ name: "", email: "", phone: "", subject: "", message: "", status: "new" });
  }, [record, open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...form, email: form.email || null, phone: form.phone || null, subject: form.subject || null };
    const { error } = record
      ? await supabase.from("contact_requests").update(payload).eq("id", record.id)
      : await supabase.from("contact_requests").insert(payload);
    if (error) return toast.error(error.message);
    toast.success(record ? "Updated" : "Created");
    qc.invalidateQueries({ queryKey: ["contacts"] });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>{record ? "Edit Contact" : "New Contact"}</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <Field label="Name"><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Email"><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
            <Field label="Phone"><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
          </div>
          <Field label="Subject"><Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></Field>
          <Field label="Message"><Textarea rows={4} required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></Field>
          <Field label="Status">
            <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="new">New</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <DialogFooter><Button type="submit" className="w-full">{record ? "Save" : "Create"}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Settings ---------------- */

type Setting = { key: string; value: string | null };

function SettingsTab() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["clinic-settings-admin"],
    queryFn: async () => {
      const { data, error } = await supabase.from("clinic_settings").select("*").order("key");
      if (error) throw error;
      return (data ?? []) as Setting[];
    },
  });

  const [local, setLocal] = useState<Record<string, string>>({});
  const [newKey, setNewKey] = useState("");
  const [newValue, setNewValue] = useState("");

  useEffect(() => {
    if (data) {
      const m: Record<string, string> = {};
      for (const s of data) m[s.key] = s.value ?? "";
      setLocal(m);
    }
  }, [data]);

  const save = async (key: string) => {
    const { error } = await supabase.from("clinic_settings").update({ value: local[key] }).eq("key", key);
    if (error) return toast.error(error.message);
    toast.success(`Saved "${key}"`);
    qc.invalidateQueries({ queryKey: ["clinic-settings-admin"] });
    qc.invalidateQueries({ queryKey: ["clinic-settings"] });
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKey) return;
    const { error } = await supabase.from("clinic_settings").insert({ key: newKey, value: newValue });
    if (error) return toast.error(error.message);
    setNewKey(""); setNewValue("");
    qc.invalidateQueries({ queryKey: ["clinic-settings-admin"] });
  };

  const del = async (key: string) => {
    if (!confirm(`Delete setting "${key}"?`)) return;
    const { error } = await supabase.from("clinic_settings").delete().eq("key", key);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["clinic-settings-admin"] });
  };

  return (
    <SectionShell title="Clinic Settings" description="Key/value pairs shown on the public website where applicable.">
      {isLoading ? <Loader2 className="mx-auto my-8 h-6 w-6 animate-spin text-muted-foreground" /> : (
        <div className="space-y-3">
          {(data ?? []).map((s) => (
            <div key={s.key} className="flex flex-wrap items-end gap-2">
              <div className="min-w-[140px] flex-1">
                <Label className="text-xs text-muted-foreground">{s.key}</Label>
                <Input value={local[s.key] ?? ""} onChange={(e) => setLocal({ ...local, [s.key]: e.target.value })} />
              </div>
              <Button size="sm" onClick={() => save(s.key)}>Save</Button>
              <Button variant="ghost" size="sm" onClick={() => del(s.key)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
            </div>
          ))}

          <form onSubmit={add} className="mt-6 rounded-xl bg-secondary/40 p-4">
            <div className="text-sm font-medium text-primary">Add new setting</div>
            <div className="mt-2 flex flex-wrap gap-2">
              <Input placeholder="key (e.g. address)" value={newKey} onChange={(e) => setNewKey(e.target.value)} />
              <Input placeholder="value" value={newValue} onChange={(e) => setNewValue(e.target.value)} />
              <Button type="submit"><Plus className="h-4 w-4" /> Add</Button>
            </div>
          </form>
        </div>
      )}
    </SectionShell>
  );
}

/* ---------------- helpers ---------------- */

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

function StatusBadge({ value }: { value: string }) {
  const tone = useMemo(() => {
    const t = value.toLowerCase();
    if (["confirmed", "answered", "resolved", "completed", "approved"].includes(t)) return "bg-emerald-100 text-emerald-700";
    if (["cancelled", "closed", "rejected"].includes(t)) return "bg-rose-100 text-rose-700";
    if (["in_progress", "pending"].includes(t)) return "bg-amber-100 text-amber-700";
    return "bg-blue-100 text-blue-700";
  }, [value]);
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${tone}`}>{value}</span>;
}

/* ---------------- Admins ---------------- */

function AdminsTab() {
  const qc = useQueryClient();
  const fetchAdmins = useServerFn(listAdmins);
  const addAdmin = useServerFn(addAdminByEmail);
  const deleteAdmin = useServerFn(removeAdmin);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admins"],
    queryFn: () => fetchAdmins(),
  });

  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setBusy(true);
    try {
      const res = await addAdmin({ data: { email } });
      toast.success(`Granted admin to ${res.email}`);
      setEmail("");
      qc.invalidateQueries({ queryKey: ["admins"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add admin");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (user_id: string, label: string) => {
    if (!confirm(`Remove admin access from ${label}?`)) return;
    try {
      await deleteAdmin({ data: { user_id } });
      toast.success("Admin removed");
      qc.invalidateQueries({ queryKey: ["admins"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to remove admin");
    }
  };

  return (
    <SectionShell
      title="Admins"
      description="Grant or revoke admin access. The user must sign up at /admin-login first."
      actions={
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          <RefreshCw className="h-4 w-4" />
        </Button>
      }
    >
      <form onSubmit={add} className="mb-6 flex flex-wrap items-end gap-2 rounded-xl bg-secondary/40 p-4">
        <div className="min-w-[220px] flex-1">
          <Label className="text-xs text-muted-foreground">Email of existing account</Label>
          <Input
            type="email"
            placeholder="newadmin@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <Button type="submit" disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          Grant Admin
        </Button>
      </form>

      {isLoading ? (
        <Loader2 className="mx-auto my-8 h-6 w-6 animate-spin text-muted-foreground" />
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Granted</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data ?? []).map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="font-medium">{a.email}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {new Date(a.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => remove(a.user_id, a.email)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {!data?.length && (
                <TableRow>
                  <TableCell colSpan={3} className="py-8 text-center text-sm text-muted-foreground">
                    No admins yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </SectionShell>
  );
}


/* ---------------- Approval Requests ---------------- */

function RequestsTab() {
  const qc = useQueryClient();
  const fetchRequests = useServerFn(listAccessRequests);
  const approveFn = useServerFn(approveAccessRequest);
  const rejectFn = useServerFn(rejectAccessRequest);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["access-requests"],
    queryFn: () => fetchRequests(),
  });

  const approve = async (user_id: string, label: string) => {
    if (!confirm(`Approve admin access for ${label}?`)) return;
    try {
      await approveFn({ data: { user_id } });
      toast.success("Approved");
      qc.invalidateQueries({ queryKey: ["access-requests"] });
      qc.invalidateQueries({ queryKey: ["admins"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to approve");
    }
  };

  const reject = async (user_id: string, label: string) => {
    if (!confirm(`Reject access for ${label}?`)) return;
    try {
      await rejectFn({ data: { user_id } });
      toast.success("Rejected");
      qc.invalidateQueries({ queryKey: ["access-requests"] });
      qc.invalidateQueries({ queryKey: ["admins"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to reject");
    }
  };

  return (
    <SectionShell
      title="Admin Approval Requests"
      description="People who signed up at /admin-login and are waiting for access."
      actions={
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          <RefreshCw className="h-4 w-4" />
        </Button>
      }
    >
      {isLoading ? (
        <Loader2 className="mx-auto my-8 h-6 w-6 animate-spin text-muted-foreground" />
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Signup date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data ?? []).map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.full_name ?? "—"}</TableCell>
                  <TableCell>{r.email}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {new Date(r.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell><StatusBadge value={r.status} /></TableCell>
                  <TableCell className="text-right">
                    {r.status === "pending" ? (
                      <div className="inline-flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => approve(r.user_id, r.email)}
                        >
                          <Check className="h-4 w-4" /> Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => reject(r.user_id, r.email)}
                        >
                          <X className="h-4 w-4" /> Reject
                        </Button>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {!data?.length && (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-sm text-muted-foreground">
                    No requests yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </SectionShell>
  );
}
