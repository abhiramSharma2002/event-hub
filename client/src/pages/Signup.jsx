import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AuthLayout from "../components/layout/AuthLayout";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage, getFieldErrors } from "../api/axios";
import { isEmail, isPhone } from "../utils/validators";

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", description: "" });
  const [logo, setLogo] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: undefined });
  };

  const onLogo = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return void toast.error("Please choose an image file");
    if (file.size > 2 * 1024 * 1024) return void toast.error("Logo must be under 2MB");
    setLogo(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (form.name.trim().length < 2) errs.name = "Organization name is required";
    if (!isEmail(form.email.trim())) errs.email = "Enter a valid email";
    if (!isPhone(form.phone.trim())) errs.phone = "Enter a valid phone number (10-15 digits)";
    if (form.password.length < 6) errs.password = "Password must be at least 6 characters";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const fd = new FormData();
    fd.append("name", form.name.trim());
    fd.append("email", form.email.trim());
    fd.append("phone", form.phone.trim());
    fd.append("password", form.password);
    fd.append("description", form.description.trim());
    if (logo) fd.append("logo", logo);

    setLoading(true);
    try {
      await signup(fd);
      toast.success("Account created");
      navigate("/dashboard");
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your organization"
      subtitle="Start publishing events in minutes"
      footer={<>Already registered? <Link to="/login" className="font-medium text-indigo-600">Log in</Link></>}
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <Input label="Organization name" required name="name" value={form.name} onChange={onChange} error={errors.name} />
        <Input label="Email" required type="email" name="email" value={form.email} onChange={onChange} error={errors.email} autoComplete="email" />
        <Input label="Phone" required name="phone" value={form.phone} onChange={onChange} error={errors.phone} />
        <Input label="Password" required type="password" name="password" value={form.password} onChange={onChange} error={errors.password} autoComplete="new-password" />
        <Input label="Description" as="textarea" rows={3} name="description" value={form.description} onChange={onChange} maxLength={500} />
        <div>
          <label className="label">Logo (optional)</label>
          <div className="flex items-center gap-3">
            {logo && <img src={URL.createObjectURL(logo)} alt="" className="h-12 w-12 rounded-full object-cover" />}
            <input type="file" accept="image/*" onChange={onLogo} className="text-sm" />
          </div>
        </div>
        <Button type="submit" loading={loading} className="w-full">Create account</Button>
      </form>
    </AuthLayout>
  );
}