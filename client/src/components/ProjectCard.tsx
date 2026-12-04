import type React from "react";
import type { Project } from "../types";
import { useNavigate } from "react-router-dom";
import { useRef, useState } from "react";
import { EllipsisIcon, ImageIcon, Loader2Icon, PlaySquareIcon, Share2Icon, Trash2Icon } from "lucide-react";
import { GhostButton, PrimaryButton } from "./Buttons";
import { useAuth } from "@clerk/clerk-react";
import api from "../configs/axios";
import toast from "react-hot-toast";

const ProjectCard = ({ gen, setGenerations, forCommunity = false }: { gen: Project; setGenerations: React.Dispatch<React.SetStateAction<Project[]>>; forCommunity?: boolean }) => {
    const { getToken } = useAuth();

    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const videoRef = useRef<HTMLVideoElement | null>(null);

    const handleDelete = async (id: string) => {
        const confirm = window.confirm("Are you sure you want to delete this project?");
        if (!confirm) return;

        try {
            const token = await getToken();
            const { data } = await api.delete(`/api/project/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setGenerations((generations) => generations.filter((gen) => gen.id !== id));
            toast.success(data.message);
        } catch (error: any) {
            toast.error(error?.response?.data?.message || error.message);
            console.log(error);
        }
    };

    const togglePublish = async (projectId: string) => {
        try {
            const token = await getToken();
            const { data } = await api.get(`/api/user/publish/${projectId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            setGenerations((generations) => generations.map((gen) => (gen.id === projectId ? { ...gen, isPublished: data.isPublished } : gen)));

            toast.success(data.isPublished ? "Project published" : "Project unpublished");
        } catch (error: any) {
            toast.error(error?.response?.data?.message || error.message);
            console.log(error);
        }
    };

    const coverImage =
        gen.generatedImages && gen.generatedImages.length > 0
            ? gen.generatedImages[0]
            : gen.generatedImage;

    const handleVideoEnter = () => {
        setIsHovered(true);
        const video = videoRef.current;
        if (!video) return;

        if (forCommunity) {
            video.muted = false;
            video.volume = 1;
        }

        const playPromise = video.play();
        if (playPromise !== undefined) {
            playPromise.catch(() => {
                video.muted = true;
                video.play().catch(() => {});
            });
        }
    };

    const handleVideoLeave = () => {
        setIsHovered(false);
        const video = videoRef.current;
        if (!video) return;

        video.muted = true;
        if (coverImage) {
            video.pause();
        }
    };

    return (
        <div key={gen.id} className="mb-4 break-inside-avoid">
            <div className="bg-[#0e0c18]/75 border border-white/12 rounded-xl overflow-hidden hover:bg-[#141122]/85 hover:border-white/25 shadow-[0_12px_36px_rgba(0,0,0,0.4)] transition-colors duration-200 group">
                {/* preview  */}
                <div
                    onClick={
                        forCommunity
                            ? undefined
                            : () => {
                                  navigate(`/result/${gen.id}`);
                                  scrollTo(0, 0);
                              }
                    }
                    onMouseEnter={handleVideoEnter}
                    onMouseLeave={handleVideoLeave}
                    className={`${gen?.aspectRatio === "9:16" ? "aspect-9/16" : "aspect-video"} relative overflow-hidden ${forCommunity ? "" : "cursor-pointer"}`}
                >
                    {/* Show bundle or single image */}
                    {coverImage && (
                        <img
                            src={coverImage}
                            alt={gen.productName}
                            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${gen.generatedVideo && isHovered ? "opacity-0" : "opacity-100"}`}
                        />
                    )}

                    {gen.generatedVideo && (
                        <video
                            ref={videoRef}
                            src={gen.generatedVideo}
                            muted
                            loop
                            playsInline
                            preload="auto"
                            autoPlay={!coverImage}
                            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
                                coverImage ? (isHovered ? "opacity-100" : "opacity-0") : "opacity-100"
                            }`}
                        />
                    )}

                    {!coverImage && !gen?.generatedVideo && (
                        <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center bg-black/20">
                            <Loader2Icon className="size-7 animate-spin" />
                        </div>
                    )}

                    {/* status badges */}
                    <div className="absolute left-3 top-3 flex gap-2 items-center">
                        {gen.isGenerating && <span className="text-xs px-2 py-1 bg-yellow-600/30 rounded-full">Generating</span>}

                        {!forCommunity && gen.isPublished && <span className="text-xs px-2 py-1 bg-green-600/30 rounded-full">Published</span>}

                        {/* Bundle indicator */}
                        {gen.generatedImages && gen.generatedImages.length > 1 && (
                            <span className="text-xs px-2 py-1 bg-violet-600/30 rounded-full flex items-center gap-1">
                                <ImageIcon className="size-3" />
                                {gen.generatedImages.length}
                            </span>
                        )}
                    </div>

                    {/* action menu for my generations only */}
                    {!forCommunity && (
                        <div
                            onClick={(e) => e.stopPropagation()}
                            onMouseDownCapture={() => {
                                setMenuOpen(true);
                            }}
                            onMouseLeave={() => {
                                setMenuOpen(false);
                            }}
                            className="absolute right-3 top-3 sm:opacity-0 group-hover:opacity-100 transition flex items-center gap-2 z-10"
                        >
                            <div className="absolute top-3 right-3">
                                <EllipsisIcon className="ml-auto bg-black/10 rounded-full p-1 size-7" />
                            </div>
                            <div className="flex flex-col items-end w-32 text-sm">
                                <ul className={`text-xs ${menuOpen ? "block" : "hidden"} verflow-hidden right-0 peer-focus:block hover:block w-40 bg-black/50 backdrop-blur text-white border border-gray-500/50 rounded-lg shadow-md mt-2 py-1 z-10`}>
                                    {/* Download image(s) */}
                                    {gen.generatedImages && gen.generatedImages.length > 0 ? (
                                        gen.generatedImages.map((imageUrl, index) => (
                                            <a key={index} href={imageUrl?.replace("/upload", "/upload/fl_attachment")} download className="flex gap-2 items-center px-4 py-2 hover:bg-black/10 cursor-pointer">
                                                <ImageIcon size={14} /> Download {index === 0 ? 'Hero' : index === 1 ? 'Detail' : 'Action'}
                                            </a>
                                        ))
                                    ) : gen.generatedImage && (
                                        <a href={gen.generatedImage?.replace("/upload", "/upload/fl_attachment")} download className="flex gap-2 items-center px-4 py-2 hover:bg-black/10 cursor-pointer">
                                            <ImageIcon size={14} /> Download Image
                                        </a>
                                    )}

                                    {gen.generatedVideo && (
                                        <a href={gen.generatedVideo?.replace("/upload", "/upload/fl_attachment")} download className="flex gap-2 items-center px-4 py-2 hover:bg-black/10 cursor-pointer">
                                            <PlaySquareIcon size={14} /> Download Video
                                        </a>
                                    )}

                                    {(gen.generatedVideo || gen.generatedImage || (gen.generatedImages && gen.generatedImages.length > 0)) && (
                                        <button onClick={() => navigator.share({ url: gen.generatedVideo || (gen.generatedImages && gen.generatedImages.length > 0 ? gen.generatedImages[0] : gen.generatedImage), title: gen.productName, text: gen.productDescription })} className="w-full flex gap-2 items-center px-4 py-2 hover:bg-black/10 cursor-pointer">
                                            <Share2Icon size={14} /> Share
                                        </button>
                                    )}

                                    <button onClick={() => handleDelete(gen.id)} className="w-full flex gap-2 items-center px-4 py-2 hover:bg-red-950/10 text-red-400 cursor-pointer">
                                        <Trash2Icon size={14} /> Delete
                                    </button>
                                </ul>
                            </div>
                        </div>
                    )}

                    {/* source images  */}
                    {gen.uploadedImages && gen.uploadedImages.length > 0 && (
                        <div className="absolute right-3 bottom-3 flex items-center pointer-events-none">
                            {gen.uploadedImages[0] && (
                                <img src={gen.uploadedImages[0]} alt="product" className={`w-14 h-14 object-cover rounded-full border-2 border-white/20 shadow-md ${forCommunity ? "" : "animate-float"}`} />
                            )}
                            {gen.uploadedImages[1] && (
                                <img src={gen.uploadedImages[1]} alt="model" className={`w-14 h-14 object-cover rounded-full border-2 border-white/20 shadow-md -ml-6 ${forCommunity ? "" : "animate-float"}`} style={forCommunity ? undefined : { animationDelay: "3s" }} />
                            )}
                        </div>
                    )}
                </div>

                {/* details  */}
                <div className="p-4">
                    {/* product name, date, aspect ratio */}
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <h3 className="font-medium text-lg mb-1">{gen.productName}</h3>
                            {!forCommunity && (
                                <>
                                    <p className="text-sm text-gray-400">Created: {new Date(gen.createdAt).toLocaleString()}</p>
                                    {gen.updatedAt && <p className="text-xs text-gray-500 mt-1">Updated: {new Date(gen.updatedAt).toLocaleString()}</p>}
                                </>
                            )}
                        </div>
                        <div className="text-right">
                            <div className="mt-2 flex flex-col items-end gap-1">
                                <span className="text-xs px-2 py-1 bg-white/5 rounded-full">Aspect: {gen.aspectRatio}</span>
                            </div>
                        </div>
                    </div>
                    {/* product description */}
                    {gen.productDescription && (
                        <div className="mt-3">
                            <p className="text-xs text-gray-400 mb-1">Description</p>
                            <div className="text-sm text-gray-300 bg-white/3 p-2 rounded-md wrap-break-word">{gen.productDescription}</div>
                        </div>
                    )}

                    {/* user prompt */}
                    {gen.userPrompt && (
                        <div className="mt-3">
                            <div className="text-xs text-gray-300 ">{gen.userPrompt}</div>
                        </div>
                    )}

                    {/* buttons (My Generations only; hidden in Community) */}
                    {!forCommunity && (
                        <div className="mt-4 grid grid-cols-2 gap-3">
                            <GhostButton
                                className="text-xs justify-center"
                                onClick={() => {
                                    navigate(`/result/${gen.id}`);
                                    scrollTo(0, 0);
                                }}
                            >
                                View Details
                            </GhostButton>
                            <PrimaryButton onClick={() => togglePublish(gen.id)} className="rounded-md">
                                {gen.isPublished ? "Unpublish" : "Publish"}
                            </PrimaryButton>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProjectCard;
