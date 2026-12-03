import { afterEach, describe, expect, it, vi } from "vitest"
import { buildAuthorizeUrl, getTikTokConfig, mapApiVideo, rankVideos, suggestedTitle } from "@/lib/tiktok"

const config = { clientKey: "key123", clientSecret: "secret", redirectUri: "https://nezus.pe/api/admin/tiktok/callback" }

describe("TikTok config", () => {
  afterEach(() => vi.unstubAllEnvs())

  it("is missing until the app keys and base URL are set", () => {
    vi.stubEnv("TIKTOK_CLIENT_KEY", "")
    expect(getTikTokConfig()).toBeNull()
  })

  it("builds the redirect URI from the base URL", () => {
    vi.stubEnv("TIKTOK_CLIENT_KEY", "k")
    vi.stubEnv("TIKTOK_CLIENT_SECRET", "s")
    vi.stubEnv("NEXT_PUBLIC_BASE_URL", "https://nezus.pe/")
    expect(getTikTokConfig()?.redirectUri).toBe("https://nezus.pe/api/admin/tiktok/callback")
  })
})

describe("TikTok authorize URL", () => {
  it("asks for profile and video list with the state", () => {
    const url = new URL(buildAuthorizeUrl(config, "abc"))
    expect(url.origin + url.pathname).toBe("https://www.tiktok.com/v2/auth/authorize/")
    expect(url.searchParams.get("client_key")).toBe("key123")
    expect(url.searchParams.get("scope")).toBe("user.info.basic,video.list")
    expect(url.searchParams.get("response_type")).toBe("code")
    expect(url.searchParams.get("redirect_uri")).toBe(config.redirectUri)
    expect(url.searchParams.get("state")).toBe("abc")
  })
})

describe("TikTok videos", () => {
  it("maps the Display API fields", () => {
    const v = mapApiVideo({
      id: "7593002091250093330",
      title: "",
      video_description: "Aretes nuevos ✨ #bisuteria",
      cover_image_url: "https://p16.tiktokcdn.com/x.jpg",
      share_url: "https://www.tiktok.com/@bisuteria.nezus/video/7593002091250093330",
      view_count: 1520,
      like_count: "88",
      create_time: 1767225600,
    })
    expect(v.id).toBe("7593002091250093330")
    expect(v.title).toBeNull()
    expect(v.view_count).toBe(1520)
    expect(v.like_count).toBe(88)
    expect(v.comment_count).toBe(0)
    expect(v.created_on_tiktok).toBe("2026-01-01T00:00:00.000Z")
  })

  const videos = [
    { id: "a", view_count: 100, like_count: 50, created_on_tiktok: "2026-11-01T00:00:00Z" },
    { id: "b", view_count: 900, like_count: 10, created_on_tiktok: "2026-10-01T00:00:00Z" },
    { id: "c", view_count: 100, like_count: 70, created_on_tiktok: "2026-12-01T00:00:00Z" },
  ]

  it("ranks the most watched first, newest breaking ties", () => {
    expect(rankVideos(videos, "views").map((v) => v.id)).toEqual(["b", "c", "a"])
  })

  it("ranks by likes or date", () => {
    expect(rankVideos(videos, "likes").map((v) => v.id)).toEqual(["c", "a", "b"])
    expect(rankVideos(videos, "recent").map((v) => v.id)).toEqual(["c", "a", "b"])
  })

  it("suggests a clean title for the store card", () => {
    expect(suggestedTitle({ title: null, description: "Aretes Mariposa ✨ #bisuteria #nezus\nEnvíos a todo Lima" })).toBe("Aretes Mariposa ✨")
    expect(suggestedTitle({ title: "Collar Perlas", description: "x" })).toBe("Collar Perlas")
    expect(suggestedTitle({ title: null, description: "#fyp #parati" })).toBe("Video de TikTok")
  })
})
