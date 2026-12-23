import { useState, type FormEvent } from 'react';
import { ArrowUpRight, CheckCircle2, Mail, Send } from 'lucide-react';
import { api } from '../lib/api';
import type { PortfolioProfile } from '../types';

interface ContactPageProps {
  profile: PortfolioProfile;
}

const TOPICS = [
  'Edu Assists Advising',
  'Research Collaboration',
  'Speaking / Mentorship',
  'Product & Engineering',
  'General Inquiry',
];

export function ContactPage({ profile }: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{
    message: string;
    emailNotification: 'sent' | 'queued_no_smtp' | 'failed';
  } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const response = await api.submitContact({
        name,
        email,
        organization,
        topic,
        message,
      });
      setResult({
        message: response.message,
        emailNotification: response.emailNotification,
      });
      setName('');
      setEmail('');
      setOrganization('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1100px] px-5 sm:px-8 py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6">
          <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
            Contact &amp; Inquiries
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-slate-950 dark:text-white text-balance">
            Start a conversation.
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-zinc-400">
            {profile.availability} Every inquiry is stored safely in the private Admin
            Inbox and can trigger real email notifications when SMTP settings are configured
            in your server environment.
          </p>

          <div className="pt-4 space-y-4 border-t border-zinc-200 dark:border-zinc-800 text-sm">
            <div>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mb-1">Direct Email</p>
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-1.5 font-medium text-slate-900 dark:text-zinc-100 hover:text-blue-700 dark:hover:text-blue-400"
              >
                <Mail className="w-4 h-4" />
                {profile.email}
              </a>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mb-1">Platform</p>
              <a
                href={profile.companyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-blue-700 dark:text-blue-400 hover:underline"
              >
                Edu Assists ({profile.companyUrl})
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mb-1">Locations</p>
              <p className="text-slate-800 dark:text-zinc-200">{profile.locations}</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {result ? (
            <div className="p-8 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 space-y-4">
              <CheckCircle2 className="w-7 h-7 text-blue-700 dark:text-blue-400" />
              <h2 className="text-2xl font-semibold text-slate-950 dark:text-white">
                Inquiry received
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
                {result.message}
              </p>
              <p className="text-xs font-mono text-slate-500 dark:text-zinc-400">
                Notification status:{' '}
                {result.emailNotification === 'sent'
                  ? 'Email sent via SMTP'
                  : result.emailNotification === 'queued_no_smtp'
                    ? 'Saved in Inbox (SMTP not configured)'
                    : 'Saved in Inbox (SMTP delivery retry needed)'}
              </p>
              <button
                type="button"
                onClick={() => setResult(null)}
                className="mt-2 px-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-sm font-medium text-slate-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-name"
                    className="text-xs font-medium text-slate-700 dark:text-zinc-300"
                  >
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B] text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-email"
                    className="text-xs font-medium text-slate-700 dark:text-zinc-300"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B] text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-org"
                    className="text-xs font-medium text-slate-700 dark:text-zinc-300"
                  >
                    Organization / University (Optional)
                  </label>
                  <input
                    id="contact-org"
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="Company or institution"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B] text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-topic"
                    className="text-xs font-medium text-slate-700 dark:text-zinc-300"
                  >
                    Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B] text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    {TOPICS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-message"
                  className="text-xs font-medium text-slate-700 dark:text-zinc-300"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  minLength={10}
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share details about your student advising goal, project, or collaboration..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B] text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-600 resize-y"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 text-white hover:bg-blue-700 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-blue-500 dark:hover:text-white disabled:opacity-60 text-sm font-medium transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
