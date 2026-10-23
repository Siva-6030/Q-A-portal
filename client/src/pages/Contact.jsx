export default function Contact() {
  return (
    <div className="max-w-md">
      <h1 className="text-xl font-display font-bold mb-4">Contact</h1>
      <div className="card space-y-3">
        <input className="input-field" placeholder="Your email" />
        <textarea className="input-field resize-none" rows={4} placeholder="Message" />
        <button className="btn-primary w-full">Send message</button>
      </div>
    </div>
  );
}
