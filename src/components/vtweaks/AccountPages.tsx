import { useLanguage } from "@/lib/i18n";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  LogOut,
  Download,
  Search,
  ShieldCheck,
  UserRound,
  RefreshCw,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth, authMessage, accountRpc, AccountActionError } from "@/lib/auth";
import { collectAdminExport } from "@/lib/admin-export";
import {
  emailSchema,
  passwordSchema,
  registerSchema,
  adminFilterSchema,
  safeCsvCell,
} from "@/lib/account-rules";
import { PageHead, Busy, InfoNote, CheckList } from "./shared";
import { BillingPanel } from "./BillingPanel";
import { LegalNotice } from "./LegalNotice";
import "./billing.css";
import { productId, productName, products, productMoney } from "@/lib/products";
import { LoginBuddy, type BuddyMood } from "./LoginBuddy";
import { passwordStrength } from "./password-strength";
function CheckoutIntent() {
  const { t: tr, locale } = useLanguage();
  const auth = useAuth();
  const [selected, setSelected] = useState<string | null>(null);
  useEffect(
    () =>
      setSelected(productId(new URLSearchParams(window.location.search).get("product")) || null),
    [],
  );
  const choice = products.find((p) => p.id === selected);
  return choice && !auth.account ? (
    <InfoNote>
      {tr("Elegiste ")}
      <strong>
        {tr(productName(choice.id))} · {tr(productMoney(choice.amount, choice.currency, locale))}
      </strong>
      {tr(". Inicia sesión para continuar al pago de prueba en Stripe. No se cobra dinero real.")}
    </InfoNote>
  ) : null;
}
export function Field({
  id,
  label,
  children,
  hint,
}: {
  id: string;
  label: string;
  children: ReactNode;
  hint?: string | undefined;
}) {
  const { t: tr } = useLanguage();
  return (
    <div className="field">
      <label htmlFor={id}>{tr(label)}</label>
      {tr(children)}
      {tr(hint && <small id={id + "-hint"}>{tr(hint)}</small>)}
    </div>
  );
}
const strengthLabels = [
  "",
  "Seguridad: débil",
  "Seguridad: aceptable",
  "Seguridad: buena",
  "Seguridad: muy buena",
];
export function PasswordField({
  id,
  label,
  value,
  setValue,
  login = false,
  strength = false,
  onFocusChange,
  onShowChange,
}: {
  id: string;
  label: string;
  value: string;
  setValue: (v: string) => void;
  login?: boolean;
  /** Shows a strength meter under the field (new passwords). */
  strength?: boolean;
  onFocusChange?: (focused: boolean) => void;
  onShowChange?: (shown: boolean) => void;
}) {
  const { t: tr } = useLanguage();
  const [show, setShow] = useState(false),
    [caps, setCaps] = useState(false);
  const level = strength ? passwordStrength(value) : 0;
  const readCaps = (event: KeyboardEvent<HTMLInputElement>) =>
    setCaps(Boolean(event.getModifierState?.("CapsLock")));
  return (
    <Field id={id} label={label} hint={login ? undefined : "Entre 10 y 128 caracteres."}>
      <div className="password-wrap">
        <input
          id={id}
          type={show ? "text" : "password"}
          required
          minLength={login ? 1 : 10}
          maxLength={128}
          autoComplete={login ? "current-password" : "new-password"}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={readCaps}
          onKeyUp={readCaps}
          onFocus={() => onFocusChange?.(true)}
          onBlur={() => {
            setCaps(false);
            onFocusChange?.(false);
          }}
          aria-describedby={login ? undefined : id + "-hint"}
        />
        <Button
          variant="ghost"
          size="icon"
          type="button"
          onClick={() => {
            setShow(!show);
            onShowChange?.(!show);
          }}
          aria-label={tr(show ? "Ocultar contraseña" : "Mostrar contraseña")}
          title={tr(show ? "Ocultar contraseña" : "Mostrar contraseña")}
        >
          {tr(show ? <EyeOff /> : <Eye />)}
        </Button>
      </div>
      {tr(
        caps && (
          <small className="caps-hint" role="status">
            {tr("Bloq Mayús está activado")}
          </small>
        ),
      )}
      {tr(
        level > 0 && (
          <div className="pw-strength" data-level={level}>
            <span aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
            <small aria-live="polite">{tr(strengthLabels[level])}</small>
          </div>
        ),
      )}
    </Field>
  );
}
function useOperation() {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const pending = useRef(false);
  async function run(fn: () => Promise<void>) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await fn();
    } catch (e) {
      setError(authMessage(e));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return {
    busy,
    error,
    notice,
    setNotice,
    setError,
    run,
  };
}
function TransitionNote() {
  const { t: tr } = useLanguage();
  return (
    <InfoNote>
      {tr(
        "Los enlaces de confirmación y recuperación abren esta web. Ábrelos en el mismo navegador donde los solicitaste. Después de confirmar tu correo, podrás iniciar sesión.",
      )}
    </InfoNote>
  );
}
export function AccountPage() {
  const { t: tr } = useLanguage();
  const auth = useAuth();
  return (
    <div className="wrap route-content">
      <PageHead
        kicker="MI CUENTA"
        title={tr("Tu espacio VTweaks.")}
        description="Tu acceso, tus preferencias y el estado real de tu licencia. Los ajustes de Windows siguen funcionando en modo local."
      />
      <CheckoutIntent />
      {tr(
        auth.error && (
          <p className="form-error" role="alert">
            {tr(auth.error)}
          </p>
        ),
      )}
      {tr(
        auth.notice && (
          <p className="form-notice" role="status">
            {tr(auth.notice)}
          </p>
        ),
      )}
      {tr(
        auth.loading ? (
          <Busy label="Comprobando sesión" />
        ) : auth.recovery ? (
          <InfoNote>
            {tr("La recuperación está activa. ")}
            <Link to="/recuperar" className="text-link">
              {tr("Establecer nueva contraseña")}
            </Link>
          </InfoNote>
        ) : auth.account ? (
          <Profile />
        ) : auth.sessionActive ? (
          <>
            <InfoNote>
              {tr(
                "La sesión existe, pero no se pudo leer el perfil. No se supone el plan ni la licencia.",
              )}
            </InfoNote>
            <Button onClick={() => void auth.refresh()}>
              <RefreshCw />
              {tr("Volver a comprobar")}
            </Button>
            <Button variant="ghost" onClick={() => void auth.signOut().catch(() => {})}>
              {tr("Cerrar sesión")}
            </Button>
          </>
        ) : (
          <div className="account-grid">
            <AccountFlow />
            <aside className="account-side">
              <span className="eyebrow">{tr("UNA CUENTA, SIN PROMESAS EXTRA")}</span>
              <h2>
                {tr("El acceso no cambia")}
                <br />
                {tr("tu Windows.")}
              </h2>
              <p>
                {tr(
                  "Guarda tu nombre y tus preferencias de correo. Consulta tu licencia tal y como figura en el servicio.",
                )}
              </p>
              <CheckList
                items={[
                  "Confirmación de correo antes de entrar",
                  "Novedades opcionales; tú das el consentimiento",
                  "Plan y licencia de solo lectura",
                  "Sesión web separada de la app de Windows",
                ]}
              />
              <TransitionNote />
            </aside>
          </div>
        ),
      )}
    </div>
  );
}
function AccountFlow() {
  const { t: tr } = useLanguage();
  const auth = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login"),
    [step, setStep] = useState(0),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [confirm, setConfirm] = useState(""),
    [marketing, setMarketing] = useState(false),
    [completed, setCompleted] = useState(false),
    [code, setCode] = useState(""),
    [remaining, setRemaining] = useState(0),
    [focus, setFocus] = useState<"email" | "password" | null>(null),
    [shown, setShown] = useState(false),
    [shake, setShake] = useState(0);
  const op = useOperation();
  const heading = useRef<HTMLHeadingElement>(null);
  const emailValid = emailSchema.safeParse(email).success;
  // VT mirrors the form; the alert and status messages below keep the actual information.
  const mood: BuddyMood = op.busy
    ? "think"
    : op.error
      ? "sad"
      : completed
        ? "happy"
        : focus === "password"
          ? shown
            ? "peek"
            : "cover"
          : focus === "email"
            ? "read"
            : "idle";
  useEffect(() => {
    if (op.error) setShake((v) => v + 1);
  }, [op.error]);
  useEffect(() => {
    if (!remaining) return;
    const t = setTimeout(() => setRemaining((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [remaining]);
  useEffect(() => {
    setShown(false);
    if (mode === "register") heading.current?.focus();
  }, [step, mode]);
  const changeMode = (m: "login" | "register") => {
    setMode(m);
    setShown(false);
    setStep(0);
    setPassword("");
    setConfirm("");
    setCompleted(false);
    op.setError("");
    op.setNotice("");
  };
  async function submit() {
    await op.run(async () => {
      if (mode === "login") {
        await auth.signIn(email, password);
        setPassword("");
        try {
          sessionStorage.setItem("vtweaks.just-signed-in", "1");
        } catch {
          /* The welcome animation is optional. */
        }
        return;
      }
      if (step === 0) {
        emailSchema.parse(email);
        setStep(1);
        return;
      }
      if (step === 1) {
        passwordSchema.parse(password);
        if (password !== confirm) throw new AccountActionError("Las contraseñas deben coincidir.");
        setStep(2);
        return;
      }
      registerSchema.parse({
        email,
        password,
        confirm,
        marketing,
      });
      await auth.signUp(email, password, confirm, marketing);
      setPassword("");
      setConfirm("");
      setCompleted(true);
      setRemaining(60);
      op.setNotice(
        "Solicitud aceptada por el servicio. Si el registro corresponde a esta dirección, recibirás una confirmación. No podemos verificar la entrega del correo.",
      );
    });
  }
  return (
    <section
      className={
        "account-form account-flow" + (shake % 2 ? " is-shaking-a" : shake ? " is-shaking-b" : "")
      }
      data-mode={mode}
    >
      <LoginBuddy
        mood={mood}
        look={Math.min(1, email.length / 30)}
        valid={emailValid}
        register={mode === "register"}
      />
      <div className="account-mode" role="group" aria-label={tr("Tipo de acceso")} data-mode={mode}>
        <Button
          variant={mode === "login" ? "secondary" : "ghost"}
          disabled={op.busy}
          aria-pressed={mode === "login"}
          onClick={() => changeMode("login")}
        >
          {tr("Iniciar sesión")}
        </Button>
        <Button
          variant={mode === "register" ? "secondary" : "ghost"}
          disabled={op.busy}
          aria-pressed={mode === "register"}
          onClick={() => changeMode("register")}
        >
          {tr("Crear cuenta")}
        </Button>
      </div>
      <h2 ref={heading} tabIndex={-1}>
        {tr(
          completed
            ? "Revisa tu correo."
            : mode === "login"
              ? "Qué bueno verte."
              : ["Tu dirección de acceso.", "Una contraseña para ti.", "Todo en orden."][step],
        )}
      </h2>
      <p>
        {tr(
          mode === "login"
            ? "Accede con tu correo y contraseña."
            : completed
              ? "Confirma tu dirección antes de entrar."
              : "La confirmación de correo es necesaria.",
        )}
      </p>
      {tr(
        mode === "register" && !completed && (
          <div
            className="stepper"
            data-step={step}
            aria-label={tr(`Paso ${step + 1} de 3: ${["Correo", "Seguridad", "Revisión"][step]}`)}
          >
            <span
              className={step === 0 ? "current" : ""}
              aria-current={step === 0 ? "step" : undefined}
            >
              1
            </span>
            <i />
            <span
              className={step === 1 ? "current" : ""}
              aria-current={step === 1 ? "step" : undefined}
            >
              2
            </span>
            <i />
            <span
              className={step === 2 ? "current" : ""}
              aria-current={step === 2 ? "step" : undefined}
            >
              3
            </span>
          </div>
        ),
      )}
      {tr(
        op.error && (
          <p className="form-error" role="alert">
            {tr(op.error)}
          </p>
        ),
      )}
      {tr(
        op.notice && (
          <p className="form-notice" role="status">
            {tr(op.notice)}
          </p>
        ),
      )}
      {completed ? (
        <>
          <details className="mt-5">
            <summary className="text-link">{tr("Mi correo incluye un código")}</summary>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void op.run(() => auth.verifyCode(email, code, "email"));
              }}
            >
              <Field id="confirm-code" label="Código de confirmación">
                <input
                  id="confirm-code"
                  inputMode="numeric"
                  pattern="[0-9]{6,8}"
                  autoComplete="one-time-code"
                  maxLength={8}
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              </Field>
              <Button type="submit" disabled={op.busy}>
                {tr(op.busy ? <Busy label="Confirmando correo" /> : "Confirmar código")}
              </Button>
            </form>
          </details>
          <Button
            variant="ghost"
            className="mt-4"
            disabled={op.busy || remaining > 0}
            onClick={() =>
              void op.run(async () => {
                await auth.resend(email);
                setRemaining(60);
                op.setNotice("Solicitud aceptada. No podemos verificar la entrega.");
              })
            }
          >
            {tr(remaining ? `Reenviar en ${remaining}s` : "Reenviar confirmación")}
          </Button>
          <Button variant="link" onClick={() => changeMode("login")}>
            {tr("Ya confirmé; iniciar sesión")}
          </Button>
          <TransitionNote />
        </>
      ) : (
        <form
          key={mode + step}
          className="account-step"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          {(mode === "login" || step === 0) && (
            <Field id="account-email" label="Correo electrónico">
              <div className="input-wrap" data-valid={emailValid || undefined}>
                <input
                  id="account-email"
                  type="email"
                  required
                  autoComplete="email"
                  maxLength={254}
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder={tr("tu@correo.com")}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setFocus("email")}
                  onBlur={() => setFocus((f) => (f === "email" ? null : f))}
                />
                <Check className="input-ok" aria-hidden="true" />
              </div>
            </Field>
          )}
          {tr(
            (mode === "login" || step === 1) && (
              <PasswordField
                id="account-password"
                label="Contraseña"
                value={password}
                setValue={setPassword}
                login={mode === "login"}
                strength={mode === "register"}
                onFocusChange={(on) =>
                  setFocus((f) => (on ? "password" : f === "password" ? null : f))
                }
                onShowChange={setShown}
              />
            ),
          )}{" "}
          {tr(
            mode === "register" && step === 1 && (
              <PasswordField
                id="account-confirm"
                label="Repite tu contraseña"
                value={confirm}
                setValue={setConfirm}
                onFocusChange={(on) =>
                  setFocus((f) => (on ? "password" : f === "password" ? null : f))
                }
                onShowChange={setShown}
              />
            ),
          )}{" "}
          {tr(
            mode === "register" && step === 1 && confirm.length > 0 && (
              <p
                className="match-hint"
                data-ok={confirm === password || undefined}
                aria-live="polite"
              >
                {tr(confirm === password ? "Las contraseñas coinciden." : "Todavía no coinciden.")}
              </p>
            ),
          )}
          {mode === "register" && step === 2 && (
            <>
              <dl className="profile-details">
                <div>
                  <dt>{tr("Correo")}</dt>
                  <dd>{email}</dd>
                </div>
                <div>
                  <dt>{tr("Contraseña")}</dt>
                  <dd>••••••••</dd>
                </div>
              </dl>
              <label className="consent">
                <input
                  type="checkbox"
                  checked={marketing}
                  onChange={(e) => setMarketing(e.target.checked)}
                />
                <span>
                  {tr(
                    "Quiero recibir novedades de VTweaks. Es opcional y puedo retirar el consentimiento desde mi perfil.",
                  )}
                </span>
              </label>
              <LegalNotice context="account" />
              <TransitionNote />
            </>
          )}
          <div className="stepper-actions">
            {tr(
              mode === "register" && step > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  aria-label={tr("Paso anterior")}
                  disabled={op.busy}
                  onClick={() => setStep((v) => v - 1)}
                >
                  <ArrowLeft />
                </Button>
              ),
            )}
            <Button className="form-submit" type="submit" disabled={op.busy} aria-busy={op.busy}>
              {tr(
                op.busy ? (
                  <Busy label={mode === "login" ? "Iniciando sesión" : "Procesando registro"} />
                ) : mode === "login" ? (
                  "Iniciar sesión"
                ) : step === 2 ? (
                  "Crear mi cuenta"
                ) : (
                  "Continuar"
                ),
              )}
              {tr(!op.busy && <ArrowRight />)}
            </Button>
          </div>
          {tr(
            mode === "login" && (
              <Button variant="link" asChild className="mt-3 p-0">
                <Link to="/recuperar">{tr("Olvidé mi contraseña")}</Link>
              </Button>
            ),
          )}
        </form>
      )}
    </section>
  );
}
function Profile() {
  const { t: tr, locale } = useLanguage();
  const auth = useAuth(),
    account = auth.account;
  const [name, setName] = useState(account?.display_name ?? ""),
    [marketing, setMarketing] = useState(account?.marketing_opt_in ?? false);
  const op = useOperation();
  // A short welcome right after signing in on this page (set by the sign-in form).
  const [welcome, setWelcome] = useState(false);
  useEffect(() => {
    try {
      if (sessionStorage.getItem("vtweaks.just-signed-in") !== "1") return;
      sessionStorage.removeItem("vtweaks.just-signed-in");
    } catch {
      return;
    }
    setWelcome(true);
    const t = setTimeout(() => setWelcome(false), 6000);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    setName(account?.display_name ?? "");
    setMarketing(account?.marketing_opt_in ?? false);
  }, [account?.id, account?.display_name, account?.marketing_opt_in]);
  if (!account) return null;
  return (
    <div className="account-grid">
      {tr(
        welcome && (
          <div className="account-welcome" role="status">
            <LoginBuddy mood="happy" />
            <div>
              <strong>{tr("Sesión iniciada.")}</strong>
              <span>{tr("Tu perfil y tu licencia están abajo.")}</span>
            </div>
          </div>
        ),
      )}
      <section className="account-form">
        <span className="eyebrow">
          <UserRound size={16} />
          {tr(" PERFIL")}
        </span>
        <h2>{account.display_name || tr("Tu perfil")}</h2>
        <dl className="profile-details">
          <div>
            <dt>{tr("Correo")}</dt>
            <dd>{account.email}</dd>
          </div>
          <div>
            <dt>{tr("Confirmación")}</dt>
            <dd>{tr(account.email_confirmed ? "Confirmado" : "Pendiente")}</dd>
          </div>
          <div>
            <dt>{tr("Cuenta creada")}</dt>
            <dd>{tr(new Date(account.created_at).toLocaleDateString(locale))}</dd>
          </div>
          <div>
            <dt>{tr("Consentimiento")}</dt>
            <dd>
              {tr(
                account.consent_at
                  ? new Date(account.consent_at).toLocaleDateString(locale)
                  : "No registrado",
              )}
            </dd>
          </div>
        </dl>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void op.run(async () => {
              await auth.preferences(name, marketing);
              op.setNotice("Preferencias guardadas en el servicio.");
            });
          }}
        >
          <Field id="profile-name" label="Nombre para mostrar">
            <input
              id="profile-name"
              autoComplete="nickname"
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
          <label className="consent">
            <input
              type="checkbox"
              checked={marketing}
              onChange={(e) => setMarketing(e.target.checked)}
            />
            <span>
              {tr("Recibir novedades por correo. Desmárcalo para retirar el consentimiento.")}
            </span>
          </label>
          <Button type="submit" disabled={op.busy}>
            {tr(op.busy ? <Busy label="Guardando preferencias" /> : "Guardar preferencias")}
          </Button>
        </form>
        {tr(
          op.error && (
            <p className="form-error" role="alert">
              {tr(op.error)}
            </p>
          ),
        )}
        {tr(
          op.notice && (
            <p className="form-notice" role="status">
              {tr(op.notice)}
            </p>
          ),
        )}
      </section>
      <aside className="account-side">
        <span className="eyebrow">{tr("PLAN Y LICENCIA / SOLO LECTURA")}</span>
        <h2>
          {tr("VTweaks ")}
          {tr(account.plan === "premium" ? "Premium" : "Free")}
        </h2>
        <dl className="profile-details">
          <div>
            <dt>{tr("Estado devuelto por el servicio")}</dt>
            <dd>{tr(account.license_status || "No informado")}</dd>
          </div>
          <div>
            <dt>{tr("Válido hasta")}</dt>
            <dd>
              {tr(
                account.valid_until
                  ? new Date(account.valid_until).toLocaleDateString(locale)
                  : "No informado",
              )}
            </dd>
          </div>
        </dl>
        <InfoNote>
          {tr(
            "La licencia comercial depende del estado confirmado por el servicio. Los pagos de prueba se muestran por separado.",
          )}
        </InfoNote>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" asChild>
            <Link to="/planes">{tr("Consultar planes")}</Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link to="/recuperar">{tr("Cambiar contraseña")}</Link>
          </Button>
          {tr(
            account.is_admin && (
              <Button asChild>
                <Link to="/administracion">
                  <ShieldCheck />
                  {tr("Administración")}
                </Link>
              </Button>
            ),
          )}
          <Button
            variant="ghost"
            disabled={op.busy}
            onClick={() => void op.run(() => auth.signOut())}
          >
            <LogOut />
            {tr("Cerrar sesión web")}
          </Button>
        </div>
        <p className="small-note">{tr("La sesión de Windows se administra por separado.")}</p>
      </aside>
      <BillingPanel />
    </div>
  );
}
export function RecoveryPage() {
  const { t: tr } = useLanguage();
  const auth = useAuth(),
    op = useOperation();
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [confirm, setConfirm] = useState(""),
    [sent, setSent] = useState(false),
    [code, setCode] = useState(""),
    [remaining, setRemaining] = useState(0),
    [focus, setFocus] = useState<"email" | "password" | null>(null),
    [shown, setShown] = useState(false),
    [shake, setShake] = useState(0);
  const emailValid = emailSchema.safeParse(email).success;
  // Same VT as the sign-in card; the alerts and status messages carry the information.
  const mood: BuddyMood =
    op.busy || auth.loading
      ? "think"
      : op.error || auth.error
        ? "sad"
        : op.notice
          ? "happy"
          : focus === "password"
            ? shown
              ? "peek"
              : "cover"
            : focus === "email"
              ? "read"
              : "idle";
  useEffect(() => {
    if (op.error) setShake((v) => v + 1);
  }, [op.error]);
  useEffect(() => {
    if (!remaining) return;
    const t = setTimeout(() => setRemaining((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [remaining]);
  return (
    <div className="wrap route-content">
      <PageHead
        kicker="SEGURIDAD"
        title={tr("Recupera tu acceso.")}
        description="Establece una contraseña nueva desde un enlace válido. Una recuperación no abre una cuenta normal antes de completar el cambio."
      />
      <div className="account-grid">
        <section
          className={
            "account-form account-flow" +
            (shake % 2 ? " is-shaking-a" : shake ? " is-shaking-b" : "")
          }
        >
          <LoginBuddy mood={mood} look={Math.min(1, email.length / 30)} valid={emailValid} />
          {tr(
            auth.error && (
              <p className="form-error" role="alert">
                {tr(auth.error)}
              </p>
            ),
          )}
          {auth.loading ? (
            <Busy label="Verificando enlace" />
          ) : auth.recovery && auth.sessionActive ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void op.run(async () => {
                  await auth.updatePassword(password, confirm);
                  setPassword("");
                  setConfirm("");
                  op.setNotice("Contraseña actualizada. Puedes volver a tu cuenta.");
                });
              }}
            >
              <h2>{tr("Nueva contraseña")}</h2>
              <PasswordField
                id="recovery-password"
                label="Contraseña nueva"
                value={password}
                setValue={setPassword}
                strength
                onFocusChange={(f) => setFocus(f ? "password" : null)}
                onShowChange={setShown}
              />
              <PasswordField
                id="recovery-confirm"
                label="Repite tu contraseña"
                value={confirm}
                setValue={setConfirm}
                onFocusChange={(f) => setFocus(f ? "password" : null)}
                onShowChange={setShown}
              />
              {tr(
                confirm && (
                  <p className="match-hint" data-ok={confirm === password || undefined}>
                    {tr(
                      confirm === password ? "Las contraseñas coinciden." : "Todavía no coinciden.",
                    )}
                  </p>
                ),
              )}
              <Button type="submit" className="form-submit" disabled={op.busy}>
                {tr(op.busy ? <Busy label="Actualizando contraseña" /> : "Guardar contraseña")}
              </Button>
            </form>
          ) : (
            <>
              <h2>{tr("Solicitar recuperación")}</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void op.run(async () => {
                    await auth.resetEmail(email);
                    setSent(true);
                    setRemaining(60);
                    op.setNotice(
                      "Solicitud aceptada. Si existe una cuenta y el servicio puede enviar correos, recibirás un enlace. No podemos verificar la entrega.",
                    );
                  });
                }}
              >
                <Field id="recovery-email" label="Correo electrónico">
                  <div className="input-wrap" data-valid={emailValid || undefined}>
                    <input
                      id="recovery-email"
                      required
                      type="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      maxLength={254}
                      placeholder={tr("tu@correo.com")}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onFocus={() => setFocus("email")}
                      onBlur={() => setFocus(null)}
                    />
                    <Check className="input-ok" aria-hidden="true" />
                  </div>
                </Field>
                <Button className="form-submit" type="submit" disabled={op.busy || remaining > 0}>
                  {tr(
                    op.busy ? (
                      <Busy label="Solicitando recuperación" />
                    ) : remaining ? (
                      `Enviar de nuevo en ${remaining}s`
                    ) : (
                      "Enviar enlace"
                    ),
                  )}
                </Button>
              </form>
              {sent && (
                <details className="mt-6">
                  <summary className="text-link">{tr("Mi correo incluye un código")}</summary>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void op.run(() => auth.verifyCode(email, code, "recovery"));
                    }}
                  >
                    <Field id="recovery-code" label="Código de recuperación">
                      <input
                        id="recovery-code"
                        inputMode="numeric"
                        pattern="[0-9]{6,8}"
                        maxLength={8}
                        autoComplete="one-time-code"
                        required
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                      />
                    </Field>
                    <Button type="submit" disabled={op.busy}>
                      {tr(op.busy ? <Busy label="Verificando código" /> : "Confirmar código")}
                    </Button>
                  </form>
                </details>
              )}
            </>
          )}
          {tr(
            op.error && (
              <p className="form-error" role="alert">
                {tr(op.error)}
              </p>
            ),
          )}
          {tr(
            op.notice && (
              <p className="form-notice" role="status">
                {tr(op.notice)}
              </p>
            ),
          )}
          <Button variant="link" asChild className="mt-3 p-0">
            <Link to="/cuenta">{tr("Volver a mi cuenta")}</Link>
          </Button>
        </section>
        <aside className="account-side">
          <span className="eyebrow">{tr("CORREO Y DOMINIOS")}</span>
          <h2>
            {tr("Un enlace válido.")}
            <br />
            {tr("El mismo navegador.")}
          </h2>
          <TransitionNote />
          <p>
            {tr(
              "La configuración de confirmación y entrega depende del servicio existente. No se ha cambiado SMTP ni desactivado la confirmación.",
            )}
          </p>
        </aside>
      </div>
    </div>
  );
}
interface AdminRow {
  id: string;
  email: string;
  display_name: string | null;
  plan: string;
  email_confirmed_at: string | null;
  marketing_opt_in: boolean;
  consent_at: string | null;
  created_at: string;
  last_sign_in_at: string | null;
}
interface AdminData {
  total: number;
  rows: AdminRow[];
  stats: {
    total: number;
    confirmed: number;
    pending: number;
    subscribed: number;
  };
}
const initialFilters = {
  search: "",
  status: "all",
  plan: "all",
  marketing: "all",
} as const;
type Filters = {
  search: string;
  status: "all" | "confirmed" | "pending";
  plan: "all" | "free" | "premium";
  marketing: "all" | "yes" | "no";
};
async function fetchAccounts(
  filters: Filters,
  offset: number,
  limit = 25,
  exporting = false,
  signal?: AbortSignal,
) {
  const f = adminFilterSchema.parse(filters);
  if (
    !Number.isInteger(offset) ||
    offset < 0 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100
  )
    throw new AccountActionError("Paginación no válida.");
  const { data, error } = await accountRpc(
    "vt_admin_accounts",
    {
      p_search: f.search,
      p_status: f.status,
      p_plan: f.plan,
      p_marketing: f.marketing,
      p_offset: offset,
      p_limit: limit,
      p_export: exporting,
    },
    signal,
  );
  if (error) throw error;
  if (!data || !Number.isInteger(data.total) || data.total < 0 || !Array.isArray(data.rows))
    throw new AccountActionError("Respuesta del servicio no válida.");
  return data as AdminData;
}
export function AdminPage() {
  const { t: tr, locale } = useLanguage();
  const auth = useAuth(),
    op = useOperation();
  const [draft, setDraft] = useState<Filters>(initialFilters),
    [filters, setFilters] = useState<Filters>(initialFilters),
    [offset, setOffset] = useState(0),
    [data, setData] = useState<AdminData | null>(null),
    [loading, setLoading] = useState(false),
    [error, setError] = useState(""),
    [revision, setRevision] = useState(0);
  const exportController = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      exportController.current?.abort();
    },
    [auth.account?.id, auth.account?.is_admin],
  );
  useEffect(() => {
    let live = true;
    const controller = new AbortController(),
      valid = auth.accountGuard(true);
    if (!auth.account?.is_admin) {
      setData(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setData(null);
    setError("");
    fetchAccounts(filters, offset, 25, false, controller.signal)
      .then((d) => {
        if (live && valid()) setData(d);
      })
      .catch((e) => {
        if (live && valid()) setError(authMessage(e));
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
      controller.abort();
    };
  }, [auth.account?.id, auth.account?.is_admin, filters, offset, revision]);
  async function exportCsv() {
    await op.run(async () => {
      const valid = auth.accountGuard(true),
        controller = new AbortController();
      if (!valid()) throw new AccountActionError("Acceso no autorizado.");
      exportController.current = controller;
      try {
        const rows = await collectAdminExport(
          (offset) => fetchAccounts(filters, offset, 100, true, controller.signal),
          valid,
          controller.signal,
        );
        if (!valid()) throw new AccountActionError("La sesión cambió. La exportación se canceló.");
        const lines = [
          [
            "Correo",
            "Nombre",
            "Plan",
            "Confirmación",
            "Novedades",
            "Consentimiento",
            "Registro",
            "Último acceso",
          ],
          ...rows.map((r) => [
            r.email,
            r.display_name,
            r.plan,
            r.email_confirmed_at ? "Confirmado" : "Pendiente",
            r.marketing_opt_in ? "Sí" : "No",
            r.consent_at,
            r.created_at,
            r.last_sign_in_at,
          ]),
        ];
        const blob = new Blob(["﻿" + lines.map((r) => r.map(safeCsvCell).join(",")).join("\r\n")], {
            type: "text/csv;charset=utf-8",
          }),
          url = URL.createObjectURL(blob),
          link = document.createElement("a");
        link.href = url;
        link.download = `VTweaks-cuentas-${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        op.setNotice("Exportación autorizada completada.");
      } finally {
        if (exportController.current === controller) exportController.current = null;
      }
    });
  }
  return (
    <div className="wrap route-content">
      <PageHead
        kicker="ADMINISTRACIÓN"
        title={tr("Cuentas y preferencias.")}
        description="Acceso validado por el servicio. No se conceden permisos por nombre, correo en la interfaz ni metadatos del navegador."
      />
      {auth.loading ? (
        <Busy label="Comprobando permisos" />
      ) : !auth.account?.is_admin ? (
        <section className="admin-locked">
          <LoginBuddy mood="locked" />
          <div>
            <h2>{tr("Esta zona es solo para administradores.")}</h2>
            <InfoNote>
              {tr(
                "Acceso restringido a administradores autorizados con correo confirmado. No se consultan cuentas sin esa autorización.",
              )}
            </InfoNote>
            <Button asChild>
              <Link to="/cuenta">{tr("Abrir mi cuenta")}</Link>
            </Button>
          </div>
        </section>
      ) : (
        <>
          <div className="admin-stats">
            {tr(
              (["total", "confirmed", "pending", "subscribed"] as const).map((k, i) => (
                <div key={k}>
                  {tr(["Cuentas", "Confirmadas", "Pendientes", "Novedades aceptadas"][i])}
                  <strong>{tr(data?.stats[k] ?? "—")}</strong>
                </div>
              )),
            )}
          </div>
          <form
            className="admin-filters"
            onSubmit={(e) => {
              e.preventDefault();
              try {
                adminFilterSchema.parse(draft);
                setFilters({
                  ...draft,
                });
                setOffset(0);
              } catch (e) {
                setError(authMessage(e));
              }
            }}
          >
            <Field id="admin-search" label="Buscar correo o nombre">
              <input
                id="admin-search"
                type="search"
                maxLength={254}
                value={draft.search}
                onChange={(e) =>
                  setDraft((v) => ({
                    ...v,
                    search: e.target.value,
                  }))
                }
              />
            </Field>
            <Field id="admin-status" label="Confirmación">
              <select
                id="admin-status"
                value={draft.status}
                onChange={(e) =>
                  setDraft((v) => ({
                    ...v,
                    status: e.target.value as Filters["status"],
                  }))
                }
              >
                <option value="all">{tr("Todas")}</option>
                <option value="confirmed">{tr("Confirmadas")}</option>
                <option value="pending">{tr("Pendientes")}</option>
              </select>
            </Field>
            <Field id="admin-plan" label="Plan">
              <select
                id="admin-plan"
                value={draft.plan}
                onChange={(e) =>
                  setDraft((v) => ({
                    ...v,
                    plan: e.target.value as Filters["plan"],
                  }))
                }
              >
                <option value="all">{tr("Todos")}</option>
                <option value="free">{tr("Free")}</option>
                <option value="premium">{tr("Premium")}</option>
              </select>
            </Field>
            <Field id="admin-marketing" label="Novedades">
              <select
                id="admin-marketing"
                value={draft.marketing}
                onChange={(e) =>
                  setDraft((v) => ({
                    ...v,
                    marketing: e.target.value as Filters["marketing"],
                  }))
                }
              >
                <option value="all">{tr("Todas")}</option>
                <option value="yes">{tr("Aceptadas")}</option>
                <option value="no">{tr("Sin consentimiento")}</option>
              </select>
            </Field>
            <Button type="submit" disabled={op.busy} className="mb-[18px]">
              <Search />
              {tr("Filtrar")}
            </Button>
          </form>
          <div className="admin-toolbar">
            <p className="text-xs text-muted-foreground">
              {tr(data ? `${data.total} cuentas coinciden` : "Consulta de cuentas")}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={loading || op.busy}
                onClick={() => setRevision((v) => v + 1)}
              >
                <RefreshCw />
                {tr("Actualizar")}
              </Button>
              <Button
                variant="outline"
                disabled={loading || op.busy || !data?.total}
                onClick={() => void exportCsv()}
              >
                {tr(
                  op.busy ? (
                    <Busy label="Exportando cuentas" />
                  ) : (
                    <>
                      <Download />
                      {tr("Exportar CSV")}
                    </>
                  ),
                )}
              </Button>
            </div>
          </div>
          {tr(
            (error || op.error) && (
              <p className="form-error" role="alert">
                {tr(error || op.error)}
              </p>
            ),
          )}
          {tr(
            op.notice && (
              <p className="form-notice" role="status">
                {tr(op.notice)}
              </p>
            ),
          )}
          {loading ? (
            <Busy label="Consultando cuentas" />
          ) : data?.rows.length ? (
            <div className="comparison-scroll">
              <table className="comparison">
                <caption className="sr-only">{tr("Cuentas autorizadas de VTweaks")}</caption>
                <thead>
                  <tr>
                    {tr(
                      ["Cuenta", "Plan", "Confirmación", "Novedades", "Registro"].map((c) => (
                        <th scope="col" key={c}>
                          {tr(c)}
                        </th>
                      )),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {data.rows.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <strong>{r.display_name || tr("Sin nombre")}</strong>
                        <br />
                        {r.email}
                      </td>
                      <td>{tr(r.plan)}</td>
                      <td>{tr(r.email_confirmed_at ? "Confirmado" : "Pendiente")}</td>
                      <td>{tr(r.marketing_opt_in ? "Aceptadas" : "Sin consentimiento")}</td>
                      <td>{tr(new Date(r.created_at).toLocaleDateString(locale))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            !error && <p role="status">{tr("No hay cuentas con estos filtros.")}</p>
          )}
          <div className="pagination">
            <Button
              variant="outline"
              disabled={offset === 0 || loading || op.busy}
              onClick={() => setOffset((v) => Math.max(0, v - 25))}
            >
              <ArrowLeft />
              {tr("Anterior")}
            </Button>
            <span>
              {tr("Página ")}
              {tr(Math.floor(offset / 25) + 1)}
            </span>
            <Button
              variant="outline"
              disabled={!data || offset + 25 >= data.total || loading || op.busy}
              onClick={() => setOffset((v) => v + 25)}
            >
              {tr("Siguiente")}
              <ArrowRight />
            </Button>
          </div>
          <InfoNote>
            {tr(
              "Para novedades, filtra correos confirmados y consentimiento aceptado. La exportación solicita autorización al servicio en cada página. Esta pantalla no envía campañas ni modifica licencias.",
            )}
          </InfoNote>
        </>
      )}
    </div>
  );
}
