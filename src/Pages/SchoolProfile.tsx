import React, { useState, useEffect, useRef } from "react";
import MainLayout from "../Layout/MainLayout";
import { useNavigate } from "react-router-dom";
import {
  Save,
  Loader2,
  Building2,
  Quote,
  MapPin,
  Mail,
  Phone,
  Image,
  Signature,
  Palette,
  User,
  ArrowLeft,
  Upload,
  Trash2,
  AlertCircle,
  Edit2,
  Globe,
  Clock,
  DollarSign,
  Calendar,
  Target,
  Lightbulb,
  UserCog,
  CheckCircle,
  PlusCircle,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import toast from "react-hot-toast";
import {
  useSchoolProfileStore,
  type SchoolProfileData,
} from "../store/schoolStore";
import schoolData from "../config/school.info";
import { useUploadStore } from "../store/uploadStore";
import { format } from "date-fns";

// Define which fields belong to each tab
const TAB_FIELDS = {
  general: [
    "name",
    "motto",
    "vision",
    "mission",
    "establishedAt",
    "principalName",
    "address",
    "website",
  ],
  branding: ["logoUrl", "signatureUrl", "primaryColor", "secondaryColor"],
  administrative: ["contactEmail", "contactPhone", "currency", "timezone"],
};

const SchoolProfile = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(false);
  const [creating, setCreating] = useState<boolean>(false);
  const [saving, setSaving] = useState<{ [key: string]: boolean }>({
    general: false,
    branding: false,
    administrative: false,
  });
  const [profile, setProfile] = useState<SchoolProfileData>({
    name: "",
    motto: "",
    vision: "",
    mission: "",
    establishedAt: new Date().toISOString().split("T")[0],
    principalName: "",
    logoUrl: "",
    signatureUrl: "",
    primaryColor: "#1E3A8A",
    secondaryColor: "#F59E0B",
    contactEmail: "",
    contactPhone: "",
    address: "",
    website: "",
    currency: "NGN",
    timezone: "Africa/Lagos",
  });
  const [editMode, setEditMode] = useState<{ [key: string]: boolean }>({
    general: false,
    branding: false,
    administrative: false,
  });
  const { fetchSchoolProfile, createSchoolProfile, updateSchoolProfile } =
    useSchoolProfileStore();
  const [previewLogo, setPreviewLogo] = useState<string | null>(null);
  const [previewSignature, setPreviewSignature] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    "general" | "branding" | "administrative"
  >("general");
  const [savedStates, setSavedStates] = useState<{ [key: string]: boolean }>({
    general: false,
    branding: false,
    administrative: false,
  });
  const [uploading, setUploading] = useState<{
    logo: boolean;
    signature: boolean;
  }>({ logo: false, signature: false });
  const [hasProfile, setHasProfile] = useState<boolean>(false);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const { getCloudinarySignature, uploadImageToCloudinary } = useUploadStore();
  const logoInputRef = useRef<HTMLInputElement>(null);
  const signatureInputRef = useRef<HTMLInputElement>(null);

  // Fetch school profile
  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const response = await fetchSchoolProfile();

      if (response.success && response.data) {
        setProfile(response.data);
        setHasProfile(true);
        // Mark all tabs as saved initially
        setSavedStates({
          general: true,
          branding: true,
          administrative: true,
        });
      } else {
        // No profile found - show create modal
        setHasProfile(false);
        setSavedStates({
          general: false,
          branding: false,
          administrative: false,
        });
        // Open create modal after a short delay
        setTimeout(() => setShowCreateModal(true), 500);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      setHasProfile(false);
      setTimeout(() => setShowCreateModal(true), 500);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProfile = async () => {
    // Validate required fields
    if (!profile.name.trim()) {
      toast.error("School name is required");
      return;
    }
    if (!profile.contactEmail.trim()) {
      toast.error("Contact email is required");
      return;
    }
    if (!profile.contactPhone.trim()) {
      toast.error("Contact phone is required");
      return;
    }
    if (!profile.address.trim()) {
      toast.error("School address is required");
      return;
    }

    setCreating(true);
    try {
      const cleanData = Object.fromEntries(
        Object.entries(profile).filter(([_, value]) => value !== ""),
      );
      const response = await createSchoolProfile(
        cleanData as SchoolProfileData,
      );
      if (response.success) {
        toast.success("School profile created successfully!");
        setHasProfile(true);
        setSavedStates({
          general: true,
          branding: true,
          administrative: true,
        });
        setEditMode({
          general: false,
          branding: false,
          administrative: false,
        });
        setShowCreateModal(false);
        await fetchProfile();
      } else {
        toast.error(response.message || "Failed to create school profile");
      }
    } catch (error) {
      console.error("Error creating profile:", error);
      toast.error("Failed to create school profile");
    } finally {
      setCreating(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
    // Mark the current tab as unsaved
    setSavedStates((prev) => ({ ...prev, [activeTab]: false }));
  };

  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
    setSavedStates((prev) => ({ ...prev, [activeTab]: false }));
  };

  // Get folder name for school branding
  const getSchoolFolder = () => {
    return `school/${schoolData.name.replace(/\s+/g, "_")}/branding`;
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "logo" | "signature",
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error("File size must be less than 2MB");
      return;
    }

    // Validate file type
    const validTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "image/svg+xml",
    ];
    if (!validTypes.includes(file.type)) {
      toast.error("Please upload a valid image (JPEG, PNG, GIF, WEBP, or SVG)");
      return;
    }

    // Set uploading state
    setUploading((prev) => ({ ...prev, [type]: true }));

    try {
      const folder = getSchoolFolder();
      const signatureRes = await getCloudinarySignature(folder);

      if (!signatureRes) {
        toast.error("Failed to get upload signature");
        setUploading((prev) => ({ ...prev, [type]: false }));
        return;
      }

      // Upload to Cloudinary
      const uploadResponse = await uploadImageToCloudinary(file, signatureRes);

      if (uploadResponse && uploadResponse.success) {
        const imageUrl = uploadResponse.url as string;

        // Update profile with the uploaded URL
        if (type === "logo") {
          setPreviewLogo(imageUrl);
          setProfile((prev) => ({ ...prev, logoUrl: imageUrl }));
        } else {
          setPreviewSignature(imageUrl);
          setProfile((prev) => ({ ...prev, signatureUrl: imageUrl }));
        }

        setSavedStates((prev) => ({ ...prev, [activeTab]: false }));
        toast.success(`${type === "logo" ? "Logo" : "Signature"} uploaded successfully!`);
      } else {
        toast.error("Failed to upload image");
      }
    } catch (error) {
      console.error("Error uploading file:", error);
      toast.error("Failed to upload image. Please try again.");
    } finally {
      setUploading((prev) => ({ ...prev, [type]: false }));
    }
  };

  const handleRemoveImage = (type: "logo" | "signature") => {
    if (type === "logo") {
      setPreviewLogo(null);
      setProfile((prev) => ({ ...prev, logoUrl: "" }));
      if (logoInputRef.current) logoInputRef.current.value = "";
    } else {
      setPreviewSignature(null);
      setProfile((prev) => ({ ...prev, signatureUrl: "" }));
      if (signatureInputRef.current) signatureInputRef.current.value = "";
    }
    setSavedStates((prev) => ({ ...prev, [activeTab]: false }));
    toast.success(`${type === "logo" ? "Logo" : "Signature"} removed`);
  };

  const validateTab = (tab: string): boolean => {
    const fields = TAB_FIELDS[tab as keyof typeof TAB_FIELDS];
    let isValid = true;

    for (const field of fields) {
      const value = profile[field as keyof SchoolProfileData];
      // Check required fields
      if (["name", "address", "contactEmail", "contactPhone"].includes(field)) {
        if (!value || String(value).trim() === "") {
          toast.error(`${field.replace(/([A-Z])/g, " $1").trim()} is required`);
          isValid = false;
        }
      }
    }
    return isValid;
  };

  const handleTabSave = async (tab: string) => {
    if (!validateTab(tab)) return;

    setSaving((prev) => ({ ...prev, [tab]: true }));
    try {
      // Prepare data for the specific tab
      const fields = TAB_FIELDS[tab as keyof typeof TAB_FIELDS];
      const tabData: Partial<SchoolProfileData> = {};

      for (const field of fields) {
        tabData[field as keyof SchoolProfileData] =
          profile[field as keyof SchoolProfileData];
      }

      const updateType =
        tab === "general"
          ? "GENERAL"
          : tab === "branding"
            ? "BRANDING"
            : "ADMINISTRATIVE";
      const response = await updateSchoolProfile(tabData, updateType);

      if (response.success) {
        toast.success(
          `${tab.charAt(0).toUpperCase() + tab.slice(1)} information saved successfully!`,
        );
        setSavedStates((prev) => ({ ...prev, [tab]: true }));
        setEditMode((prev) => ({ ...prev, [tab]: false }));
        await fetchProfile();
      } else {
        toast.error(response.message || `Failed to save ${tab} information`);
      }
    } catch (error) {
      console.error("Error saving profile:", error);
      toast.error(`Failed to save ${tab} information`);
    } finally {
      setSaving((prev) => ({ ...prev, [tab]: false }));
    }
  };

  const handleCancelEdit = (tab: string) => {
    setEditMode((prev) => ({ ...prev, [tab]: false }));
    fetchProfile();
  };

  const toggleEditMode = (tab: string) => {
    setEditMode((prev) => ({ ...prev, [tab]: true }));
  };

  const timezones = [
    "Africa/Lagos",
    "Africa/Johannesburg",
    "Africa/Nairobi",
    "Africa/Cairo",
    "Africa/Casablanca",
    "UTC",
    "America/New_York",
    "America/Los_Angeles",
    "America/Chicago",
    "America/Denver",
    "Europe/London",
    "Europe/Paris",
    "Europe/Berlin",
    "Asia/Dubai",
    "Asia/Singapore",
    "Asia/Tokyo",
    "Australia/Sydney",
  ];

  const currencies = [
    "NGN",
    "USD",
    "EUR",
    "GBP",
    "KES",
    "ZAR",
    "AED",
    "SGD",
    "JPY",
    "AUD",
    "GHS",
    "EGP",
  ];

  const renderTabActions = (tab: string) => {
    const isEditing = editMode[tab as keyof typeof editMode];
    const isSaving = saving[tab as keyof typeof saving];
    const isSaved = savedStates[tab as keyof typeof savedStates];

    return (
      <div className="flex items-center gap-2">
        {isSaved && !isEditing && hasProfile && (
          <span className="flex items-center gap-1 text-xs text-green-500">
            <CheckCircle className="w-3.5 h-3.5" />
            Saved
          </span>
        )}
        {isEditing ? (
          <>
            <button
              onClick={() => handleCancelEdit(tab)}
              disabled={isSaving}
              className="px-3 py-1.5 rounded-lg border border-border text-text-primary hover:bg-surface-secondary transition-colors text-sm disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={() => handleTabSave(tab)}
              disabled={isSaving}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-white hover:bg-primary-hover transition-colors text-sm disabled:opacity-50"
            >
              {isSaving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              Save {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          </>
        ) : (
          hasProfile && (
            <button
              onClick={() => toggleEditMode(tab)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors text-sm"
            >
              <Edit2 className="w-3.5 h-3.5" />
              Edit
            </button>
          )
        )}
      </div>
    );
  };

  const renderGeneralTab = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-sm font-medium text-text-secondary">
          General Information
        </h3>
        {renderTabActions("general")}
      </div>

      <div className="space-y-4">
        {/* School Name */}
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1.5">
            School Name *
          </label>
          <div className="relative">
            <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
            <input
              type="text"
              name="name"
              value={profile.name}
              onChange={handleInputChange}
              disabled={!editMode.general}
              placeholder="Enter school name..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60 disabled:cursor-not-allowed"
            />
          </div>
        </div>

        {/* Motto */}
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1.5">
            School Motto
          </label>
          <div className="relative">
            <Quote className="absolute left-3 top-3 w-4 h-4 text-text-secondary" />
            <textarea
              name="motto"
              value={profile.motto}
              onChange={handleInputChange}
              disabled={!editMode.general}
              placeholder="Enter school motto..."
              rows={2}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60 disabled:cursor-not-allowed resize-none"
            />
          </div>
        </div>

        {/* Vision */}
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1.5">
            Vision
          </label>
          <div className="relative">
            <Target className="absolute left-3 top-3 w-4 h-4 text-text-secondary" />
            <textarea
              name="vision"
              value={profile.vision}
              onChange={handleInputChange}
              disabled={!editMode.general}
              placeholder="Enter school vision..."
              rows={2}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60 disabled:cursor-not-allowed resize-none"
            />
          </div>
        </div>

        {/* Mission */}
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1.5">
            Mission
          </label>
          <div className="relative">
            <Lightbulb className="absolute left-3 top-3 w-4 h-4 text-text-secondary" />
            <textarea
              name="mission"
              value={profile.mission}
              onChange={handleInputChange}
              disabled={!editMode.general}
              placeholder="Enter school mission..."
              rows={2}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60 disabled:cursor-not-allowed resize-none"
            />
          </div>
        </div>

        {/* Principal Name */}
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1.5">
            Principal Name
          </label>
          <div className="relative">
            <UserCog className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
            <input
              type="text"
              name="principalName"
              value={profile.principalName}
              onChange={handleInputChange}
              disabled={!editMode.general}
              placeholder="Enter principal name..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60 disabled:cursor-not-allowed"
            />
          </div>
        </div>

        {/* Established Date */}
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1.5">
            Established Date
          </label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
            <input
              type="date"
              name="establishedAt"
              value={format(profile.establishedAt, "yyyy-MM-dd")}
              onChange={handleInputChange}
              disabled={!editMode.general}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60 disabled:cursor-not-allowed"
            />
          </div>
        </div>

        {/* Address */}
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1.5">
            Address *
          </label>
          <div className="relative">
            <MapPin className="absolute left-3 top-3 w-4 h-4 text-text-secondary" />
            <textarea
              name="address"
              value={profile.address}
              onChange={handleInputChange}
              disabled={!editMode.general}
              placeholder="Enter school address..."
              rows={3}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60 disabled:cursor-not-allowed resize-none"
            />
          </div>
        </div>

        {/* Website */}
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1.5">
            Website
          </label>
          <div className="relative">
            <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
            <input
              type="url"
              name="website"
              value={profile.website}
              onChange={handleInputChange}
              disabled={!editMode.general}
              placeholder="Enter website URL..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60 disabled:cursor-not-allowed"
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderBrandingTab = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-sm font-medium text-text-secondary">
          Branding Information
        </h3>
        {renderTabActions("branding")}
      </div>

      <div className="space-y-6">
        {/* Logo */}
        <div>
          <label className="block text-sm font-medium text-text-primary mb-2">
            School Logo
          </label>
          <div className="flex items-center gap-4">
            <div className="w-24 h-24 rounded-xl bg-surface-secondary border-2 border-dashed border-border overflow-hidden flex items-center justify-center relative group">
              {previewLogo || profile.logoUrl ? (
                <>
                  <img
                    src={previewLogo || profile.logoUrl}
                    alt="School Logo"
                    className="w-full h-full object-contain"
                  />
                  {editMode.branding && (
                    <button
                      onClick={() => handleRemoveImage("logo")}
                      className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                    >
                      <Trash2 className="w-6 h-6 text-white" />
                    </button>
                  )}
                </>
              ) : (
                <div className="text-center">
                  <Image className="w-8 h-8 text-text-secondary mx-auto" />
                  <span className="text-xs text-text-secondary">No logo</span>
                </div>
              )}
            </div>

            {editMode.branding && (
              <div>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, "logo")}
                  className="hidden"
                  disabled={uploading.logo}
                />
                <button
                  onClick={() => logoInputRef.current?.click()}
                  disabled={uploading.logo}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-text-primary hover:bg-surface-secondary transition-colors text-sm disabled:opacity-50"
                >
                  {uploading.logo ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  {uploading.logo ? "Uploading..." : "Upload Logo"}
                </button>
                <p className="text-xs text-text-secondary mt-1">
                  Max 2MB • JPG, PNG, GIF, WEBP, SVG
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Signature */}
        <div>
          <label className="block text-sm font-medium text-text-primary mb-2">
            Principal Signature
          </label>
          <div className="flex items-center gap-4">
            <div className="w-48 h-16 rounded-xl bg-surface-secondary border-2 border-dashed border-border overflow-hidden flex items-center justify-center relative group">
              {previewSignature || profile.signatureUrl ? (
                <>
                  <img
                    src={previewSignature || profile.signatureUrl}
                    alt="Principal Signature"
                    className="w-full h-full object-contain"
                  />
                  {editMode.branding && (
                    <button
                      onClick={() => handleRemoveImage("signature")}
                      className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                    >
                      <Trash2 className="w-6 h-6 text-white" />
                    </button>
                  )}
                </>
              ) : (
                <div className="text-center">
                  <Signature className="w-8 h-8 text-text-secondary mx-auto" />
                  <span className="text-xs text-text-secondary">
                    No signature
                  </span>
                </div>
              )}
            </div>

            {editMode.branding && (
              <div>
                <input
                  ref={signatureInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, "signature")}
                  className="hidden"
                  disabled={uploading.signature}
                />
                <button
                  onClick={() => signatureInputRef.current?.click()}
                  disabled={uploading.signature}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-text-primary hover:bg-surface-secondary transition-colors text-sm disabled:opacity-50"
                >
                  {uploading.signature ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  {uploading.signature ? "Uploading..." : "Upload Signature"}
                </button>
                <p className="text-xs text-text-secondary mt-1">
                  Max 2MB • JPG, PNG, GIF, WEBP, SVG
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Colors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1.5">
              Primary Color
            </label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                name="primaryColor"
                value={profile.primaryColor}
                onChange={handleColorChange}
                disabled={!editMode.branding}
                className="w-12 h-12 rounded-lg border border-border cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              />
              <input
                type="text"
                name="primaryColor"
                value={profile.primaryColor}
                onChange={handleInputChange}
                disabled={!editMode.branding}
                className="flex-1 px-3 py-2 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-1.5">
              Secondary Color
            </label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                name="secondaryColor"
                value={profile.secondaryColor}
                onChange={handleColorChange}
                disabled={!editMode.branding}
                className="w-12 h-12 rounded-lg border border-border cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              />
              <input
                type="text"
                name="secondaryColor"
                value={profile.secondaryColor}
                onChange={handleInputChange}
                disabled={!editMode.branding}
                className="flex-1 px-3 py-2 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60 disabled:cursor-not-allowed"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAdministrativeTab = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-sm font-medium text-text-secondary">
          Administrative Settings
        </h3>
        {renderTabActions("administrative")}
      </div>

      <div className="space-y-4">
        {/* Contact Email */}
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1.5">
            Contact Email *
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
            <input
              type="email"
              name="contactEmail"
              value={profile.contactEmail}
              onChange={handleInputChange}
              disabled={!editMode.administrative}
              placeholder="Enter contact email..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60 disabled:cursor-not-allowed"
            />
          </div>
        </div>

        {/* Contact Phone */}
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1.5">
            Contact Phone *
          </label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
            <input
              type="tel"
              name="contactPhone"
              value={profile.contactPhone}
              onChange={handleInputChange}
              disabled={!editMode.administrative}
              placeholder="Enter contact phone..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60 disabled:cursor-not-allowed"
            />
          </div>
        </div>

        {/* Currency */}
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1.5">
            Currency
          </label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
            <select
              name="currency"
              value={profile.currency}
              onChange={handleInputChange}
              disabled={!editMode.administrative}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {currencies.map((currency) => (
                <option key={currency} value={currency}>
                  {currency}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Timezone */}
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1.5">
            Timezone
          </label>
          <div className="relative">
            <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
            <select
              name="timezone"
              value={profile.timezone}
              onChange={handleInputChange}
              disabled={!editMode.administrative}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {timezones.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Timestamps */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-border">
          <div>
            <p className="text-xs text-text-secondary">Created</p>
            <p className="text-sm text-text-primary">
              {profile.createdAt
                ? new Date(profile.createdAt).toLocaleString()
                : "—"}
            </p>
          </div>
          <div>
            <p className="text-xs text-text-secondary">Last Updated</p>
            <p className="text-sm text-text-primary">
              {profile.updatedAt
                ? new Date(profile.updatedAt).toLocaleString()
                : "—"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  // Create Profile Modal
  const renderCreateModal = () => (
    <AnimatePresence>
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-surface rounded-xl border border-border max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-border">
              <div>
                <h2 className="text-xl font-bold text-text-primary">
                  Create School Profile
                </h2>
                <p className="text-sm text-text-secondary mt-1">
                  Fill in the basic information to get started
                </p>
              </div>
              <button
                onClick={() => {
                  if (!creating) {
                    setShowCreateModal(false);
                    navigate(-1);
                  }
                }}
                className="p-1.5 rounded-lg hover:bg-surface-secondary transition-colors"
              >
                <X className="w-5 h-5 text-text-secondary" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-auto p-5">
              <div className="space-y-4">
                {/* School Name */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-1.5">
                    School Name *
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
                    <input
                      type="text"
                      name="name"
                      value={profile.name}
                      onChange={handleInputChange}
                      placeholder="Enter school name..."
                      className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                {/* Contact Email */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-1.5">
                    Contact Email *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
                    <input
                      type="email"
                      name="contactEmail"
                      value={profile.contactEmail}
                      onChange={handleInputChange}
                      placeholder="Enter contact email..."
                      className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                {/* Contact Phone */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-1.5">
                    Contact Phone *
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
                    <input
                      type="tel"
                      name="contactPhone"
                      value={profile.contactPhone}
                      onChange={handleInputChange}
                      placeholder="Enter contact phone..."
                      className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                {/* Address */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-1.5">
                    Address *
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 w-4 h-4 text-text-secondary" />
                    <textarea
                      name="address"
                      value={profile.address}
                      onChange={handleInputChange}
                      placeholder="Enter school address..."
                      rows={3}
                      className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                    />
                  </div>
                </div>

                {/* Motto */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-1.5">
                    Motto (Optional)
                  </label>
                  <input
                    type="text"
                    name="motto"
                    value={profile.motto}
                    onChange={handleInputChange}
                    placeholder="Enter school motto..."
                    className="w-full px-3 py-2 text-sm rounded-lg bg-surface-secondary border border-border text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end gap-3 p-5 border-t border-border">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  navigate(-1);
                }}
                disabled={creating}
                className="px-4 py-2 rounded-lg border border-border text-text-primary hover:bg-surface-secondary transition-colors text-sm disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateProfile}
                disabled={creating}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary-hover transition-colors text-sm disabled:opacity-50"
              >
                {creating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <PlusCircle className="w-4 h-4" />
                    Create Profile
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  return (
    <MainLayout>
      <div className="p-4 md:p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="p-2 rounded-lg bg-surface-secondary hover:bg-surface transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-text-primary" />
            </button>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-text-primary">
                School Profile
              </h1>
              <p className="text-text-secondary text-sm">
                {hasProfile
                  ? "Manage your school information - each section saves independently"
                  : "Create your school profile to get started"}
              </p>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto mb-3" />
              <p className="text-text-secondary">Loading school profile...</p>
            </div>
          </div>
        ) : !hasProfile ? (
          // Show placeholder while modal opens
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Building2 className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-text-primary">
                No School Profile Found
              </h3>
              <p className="text-text-secondary mt-2">
                Please create a school profile to get started.
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Tabs */}
            <div className="border-b border-border">
              <nav className="flex gap-4 overflow-x-auto pb-1">
                <button
                  onClick={() => setActiveTab("general")}
                  className={`px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                    activeTab === "general"
                      ? "text-primary border-b-2 border-primary"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  <Building2 className="w-4 h-4 inline mr-1.5" />
                  General
                  {!savedStates.general && (
                    <span className="ml-1.5 w-2 h-2 rounded-full bg-yellow-500 inline-block" />
                  )}
                </button>
                <button
                  onClick={() => setActiveTab("branding")}
                  className={`px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                    activeTab === "branding"
                      ? "text-primary border-b-2 border-primary"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  <Palette className="w-4 h-4 inline mr-1.5" />
                  Branding
                  {!savedStates.branding && (
                    <span className="ml-1.5 w-2 h-2 rounded-full bg-yellow-500 inline-block" />
                  )}
                </button>
                <button
                  onClick={() => setActiveTab("administrative")}
                  className={`px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                    activeTab === "administrative"
                      ? "text-primary border-b-2 border-primary"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  <User className="w-4 h-4 inline mr-1.5" />
                  Administrative
                  {!savedStates.administrative && (
                    <span className="ml-1.5 w-2 h-2 rounded-full bg-yellow-500 inline-block" />
                  )}
                </button>
              </nav>
            </div>

            {/* Tab Content */}
            <div className="bg-surface rounded-xl border border-border p-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  {activeTab === "general" && renderGeneralTab()}
                  {activeTab === "branding" && renderBrandingTab()}
                  {activeTab === "administrative" && renderAdministrativeTab()}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Unsaved Changes Warning */}
            {!savedStates[activeTab] && editMode[activeTab] && (
              <div className="bg-yellow-500/10 rounded-lg p-3 border border-yellow-500/20 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-yellow-500" />
                <p className="text-sm text-yellow-500">
                  You have unsaved changes in this section. Click "Save{" "}
                  {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}" to
                  save.
                </p>
              </div>
            )}

            {/* Info Banner */}
            <div className="bg-primary/5 rounded-xl border border-primary/20 p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-primary mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-primary mb-1">
                    Profile Information
                  </h3>
                  <p className="text-xs text-text-secondary">
                    Each section saves independently. Click "Edit" on any
                    section to make changes, then click "Save" to update only
                    that section.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Create Modal */}
        {renderCreateModal()}
      </div>
    </MainLayout>
  );
};

export default SchoolProfile;