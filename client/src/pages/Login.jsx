import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AuthLayout from "../components/layout/AuthLayout";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../api/axios";
import { isEmail } from "../utils/validators";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: undefined });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!isEmail(form.email.trim())) errs.email = "Enter a valid email";
    if (!form.password) errs.password = "Password is required";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setLoading(true);
    try {
      await login({ email: form.email.trim(), password: form.password });
      navigate("/dashboard");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to manage your events"
      footer={<>New here? <Link to="/signup" className="font-medium text-indigo-600">Create an account</Link></>}
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <Input label="Email" type="email" name="email" value={form.email} onChange={onChange} error={errors.email} autoComplete="email" />
        <Input label="Password" type="password" name="password" value={form.password} onChange={onChange} error={errors.password} autoComplete="current-password" />
        <Button type="submit" loading={loading} className="w-full">Log in</Button>
      </form>
    </AuthLayout>
  );
}