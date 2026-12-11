import { useRef, useState } from "react";
import toast from "react-hot-toast";
import Button from "./Button";
import { uploadImage } from "../../api/event.api";
import { getErrorMessage } from "../../api/axios";
import { log } from "../../utils/logger";

export default function ImageUpload({ label, value, onChange, hint, heightClass = "h-32" }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return void toast.error("Please choose an image file");
    if (file.size > 2 * 1024 * 1024) return void toast.error("Image must be under 2MB");

    setUploading(true);
    try {
      const { url } = await uploadImage(file);
      log("UI", "Image uploaded", url);
      onChange(url);
    } catch (err) {
      toast.error(getErrorMessage(err, "Upload failed"));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      {label && <p className="label">{label}</p>}
      <div className={`flex items-center justify-center overflow-hidden rounded-lg border border-dashed border-gray-300 bg-gray-50 ${heightClass}`}>
        {value ? (
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="text-xs text-gray-400">No image</span>
        )}
      </div>
      <div className="mt-2 flex gap-2">
        <Button variant="outline" loading={uploading} onClick={() => inputRef.current?.click()}>
          {value ? "Change" : "Upload"}
        </Button>
        {value && <Button variant="ghost" onClick={() => onChange("")}>Remove</Button>}
      </div>
      {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
    </div>
  );
}