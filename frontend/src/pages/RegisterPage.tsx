import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { register } from "../api/auth-service";
import { getErrorMessage, getErrorStatus } from "../api/client";
import { ErrorMessage } from "../components/common/Status";

interface RegisterErrors {
  name?: string;
  email?: string;
  password?: string;
  password2?: string;
}

function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    const found: RegisterErrors = {};
    if (name.trim().length < 3) found.name = "Ad soyad en az 3 karakter olmalı.";
    if (!email.includes("@")) found.email = "Geçerli bir e-posta girin.";
    if (password.length < 6) found.password = "Şifre en az 6 karakter olmalı.";
    if (password2 !== password) found.password2 = "Şifreler aynı değil.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setServerError("");
    setSubmitting(true);
    try {
      await register(name.trim(), email, password);
      // Kayıt başarılı: aynı bilgilerle giriş yap
      await login(email, password);
      navigate("/admin");
    } catch (err) {
      const status = getErrorStatus(err);
      setServerError(status === 409 ? "Bu e-posta zaten kayıtlı." : getErrorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <section className="form-alani">
      {serverError && <ErrorMessage message={serverError} />}
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-grup">
          <label htmlFor="name">Ad Soyad</label>
          <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)}
            aria-invalid={errors.name ? true : undefined} />
          {errors.name && <span className="hata-metni">{errors.name}</span>}
        </div>
        <div className="form-grup">
          <label htmlFor="email">E-posta</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            aria-invalid={errors.email ? true : undefined} />
          {errors.email && <span className="hata-metni">{errors.email}</span>}
        </div>
        <div className="form-grup">
          <label htmlFor="password">Şifre</label>
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
            aria-invalid={errors.password ? true : undefined} />
          {errors.password && <span className="hata-metni">{errors.password}</span>}
        </div>
        <div className="form-grup">
          <label htmlFor="password2">Şifre (tekrar)</label>
          <input id="password2" type="password" value={password2} onChange={(e) => setPassword2(e.target.value)}
            aria-invalid={errors.password2 ? true : undefined} />
          {errors.password2 && <span className="hata-metni">{errors.password2}</span>}
        </div>
        <button type="submit" disabled={submitting}>{submitting ? "Kaydediliyor…" : "Kayıt ol"}</button>
      </form>
      <p className="form-linkleri">
        <Link to="/login">Zaten hesabın var mı? Giriş yap</Link>
      </p>
    </section>
  );
}

export default RegisterPage;
