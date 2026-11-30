"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import axios from "axios";
import { Award, BookOpen, CheckCircle2, Search, ShieldCheck, XCircle, LockKeyhole, Copy, PlusCircle } from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

function Header() {
  return <header className="header"><Link href="/" className="brand"><span className="brandIcon"><BookOpen size={27}/></span><span><b>Steadfast</b><small>English Spoken Coaching</small></span></Link><div className="iso"><Award size={24}/><span><b>ISO Certified</b><small>Institute credential</small></span></div><nav><Link href="/">Home</Link><a href="#about">About</a><Link href="/verify">Verify Certificate</Link><Link className="navAdmin" href="/admin">Admin</Link></nav></header>;
}
function Shell({ children }) { return <><Header/>{children}<footer>© {new Date().getFullYear()} Steadfast English Spoken Coaching · Certificate verification demo</footer></>; }

function VerifyPage() {
  const { certificateId: routeId } = useParams();
  const [id, setId] = useState(routeId || "");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function verify(value = id) {
    const clean = value.trim();
    if (!clean) { setError("Please enter a certificate number."); return; }
    setLoading(true); setError(""); setResult(null);
    try {
      const { data } = await axios.get(`${API}/verify/${encodeURIComponent(clean)}`);
      setResult(data);
      router.replace(`/verify/${encodeURIComponent(clean)}`);
    } catch (e) {
      if (e.response?.data?.status === "not_found") setError("No certificate was found with this number.");
      else if (e.response?.status === 400) setError("Please enter a valid certificate number.");
      else setError("Verification service is unavailable. Please try again.");
    } finally { setLoading(false); }
  }

  useEffect(() => { if (routeId) { setId(routeId); verify(routeId); } }, [routeId]);

  return <Shell><main className="verifyPage">
    <div className="heroTitle"><span className="eyebrow">STEADFAST ENGLISH SPOKEN COACHING</span><h1>Certificate <em>Verification</em></h1><p>Verify the authenticity of a certificate issued by our institute.</p></div>
    <section className="verifyCard">
      <div className="inputTitle"><div className="iconTile"><Award size={34}/></div><div><h2>Verify Your Certificate</h2><p>Enter the unique certificate number printed on your certificate.</p></div></div>
      <form className="searchForm" onSubmit={e => { e.preventDefault(); verify(); }}>
        <input value={id} onChange={e => setId(e.target.value)} placeholder="e.g. STF-AB12CD34" aria-label="Certificate number"/>
        <button disabled={loading}><Search size={18}/>{loading ? "Verifying..." : "Verify Certificate"}</button>
      </form>
      {loading && <div className="notice loading">Checking certificate records…</div>}
      {error && <div className="notice error"><XCircle/><div><b>Certificate Not Found</b><p>{error}</p></div></div>}
      {result?.status === "valid" && <Result result={result} />}
      {result?.status === "revoked" && <div className="notice error"><XCircle/><div><b>Certificate Revoked</b><p>{result.message} {result.certificate?.revocationReason || ""}</p></div></div>}
      <div className="trustRow"><span><ShieldCheck/>Authentic records</span><span><Award/>Institute issued</span><span><LockKeyhole/>Public verification</span></div>
    </section>
  </main></Shell>;
}

function Result({ result }) {
  const c = result.certificate;
  const issued = new Date(c.issueDate).toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" });
  const copy = () => navigator.clipboard?.writeText(window.location.href);
  return <div className="resultBox"><div className="verifiedHeading"><CheckCircle2 size={36}/><div><h2>Certificate Verified</h2><p>This certificate is recorded as valid by {c.instituteName}.</p></div></div>
    <div className="detailsGrid"><div className="detail"><small>Student Name</small><b>{c.studentName}</b></div><div className="detail"><small>Course Name</small><b>{c.courseName}</b></div><div className="detail"><small>Issue Date</small><b>{issued}</b></div><div className="detail"><small>Certificate ID</small><b>{c.certificateId}</b></div><div className="detail"><small>Institute</small><b>{c.instituteName}</b></div><div className="detail"><small>Status</small><b className="validText">Valid</b></div></div>
    <div className="resultActions"><button className="secondaryBtn" onClick={copy}><Copy size={16}/>Copy verification link</button></div>
  </div>;
}

function AdminPage() {
  const [key, setKey] = useState(process.env.NEXT_PUBLIC_ADMIN_API_KEY || "");
  const [form, setForm] = useState({ studentName:"", courseName:"English Speaking & Communication Skills", issueDate:new Date().toISOString().slice(0,10) });
  const [created, setCreated] = useState(null);
  const [error, setError] = useState("");
  const [items, setItems] = useState([]);
  const [busy, setBusy] = useState(false);
  const headers = { "x-admin-api-key": key };

  async function load() {
    try { const { data } = await axios.get(`${API}/certificates`, { headers }); setItems(data.certificates); }
    catch { setError("Could not load records. Check your admin API key."); }
  }
  useEffect(() => { if (key) load(); }, []);

  async function submit(e) {
    e.preventDefault(); setBusy(true); setError(""); setCreated(null);
    try {
      const { data } = await axios.post(`${API}/certificates`, form, { headers });
      setCreated(data.certificate); setForm(f => ({ ...f, studentName:"" })); load();
    } catch (e) { setError(e.response?.data?.message || "Could not issue certificate."); }
    finally { setBusy(false); }
  }
  async function revoke(certificateId) {
    const reason = window.prompt("Reason for revocation:");
    if (!reason) return;
    try { await axios.patch(`${API}/certificates/${certificateId}/revoke`, { reason }, { headers }); load(); }
    catch { setError("Could not revoke certificate."); }
  }

  return <Shell><main className="adminPage"><div className="adminHeading"><span className="eyebrow">INSTITUTE MANAGEMENT</span><h1>Certificate Admin</h1><p>Create and manage institute-approved certificate records.</p></div>
    <section className="adminPanel"><label className="fieldLabel">Demo admin API key<input value={key} onChange={e=>setKey(e.target.value)} placeholder="Enter key from backend .env" type="password"/></label>
      <form onSubmit={submit} className="adminForm"><h2><PlusCircle/> Issue a certificate</h2>
        <label className="fieldLabel">Student name<input required value={form.studentName} onChange={e=>setForm({...form,studentName:e.target.value})} placeholder="Student full name"/></label>
        <label className="fieldLabel">Course name<input required value={form.courseName} onChange={e=>setForm({...form,courseName:e.target.value})}/></label>
        <label className="fieldLabel">Issue date<input required type="date" value={form.issueDate} onChange={e=>setForm({...form,issueDate:e.target.value})}/></label>
        <button disabled={busy || !key}>{busy ? "Creating…" : "Issue certificate"}</button>
      </form>
      {error && <div className="notice error">{error}</div>}
      {created && <div className="createdBox"><div className="verifiedHeading"><CheckCircle2/><b>Certificate issued: {created.certificateId}</b></div><p>Verification URL: <a href={created.verificationUrl} target="_blank" rel="noreferrer">{created.verificationUrl}</a></p><img src={created.qrCodeDataUrl} alt="Certificate verification QR code"/><p className="muted">Save or print this QR code with the approved certificate design.</p></div>}
    </section>
    <section className="adminPanel"><div className="listHead"><h2>Issued certificates</h2><button className="secondaryBtn" onClick={load}>Refresh</button></div>
      {items.length === 0 ? <p className="muted">No records loaded. Enter the admin key and refresh.</p> : items.map(c=><div className="record" key={c._id}><div><b>{c.studentNameSnapshot}</b><small>{c.certificateId} · {c.courseNameSnapshot}</small><span className={c.status === "valid" ? "validText" : "revokedText"}>{c.status}</span></div>{c.status === "valid" && <button className="revokeBtn" onClick={()=>revoke(c.certificateId)}>Revoke</button>}</div>)}
    </section>
  </main></Shell>;
}

function Home() {
  return <Shell><main className="homePage"><div className="homeCopy"><span className="eyebrow">STEADFAST ENGLISH SPOKEN COACHING</span><h1>Every achievement deserves to be <em>verified.</em></h1><p>Check the authenticity of certificates issued by Steadfast English Spoken Coaching using a certificate number or QR code.</p><Link className="primaryLink" href="/verify"><ShieldCheck/> Verify a certificate</Link></div><div className="certificateArt"><Award size={100}/><b>Certificate of Completion</b><span>Steadfast English Spoken Coaching</span><div className="artLine"/><div className="artLine short"/><small>UNIQUE CERTIFICATE ID · QR VERIFICATION</small></div></main><section id="about" className="homeFeatures"><div><ShieldCheck/><b>Institute-approved records</b><small>Verify issued certificate details</small></div><div><Award/><b>Unique certificate IDs</b><small>One ID for every issued record</small></div><div><LockKeyhole/><b>Simple public verification</b><small>Scan or enter a certificate number</small></div></section></Shell>;
}

export { AdminPage, Home, VerifyPage };
