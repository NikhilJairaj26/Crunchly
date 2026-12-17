import { useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { DotsThree, Plus } from "phosphor-react-native";
import { useState } from "react";
import { Alert, RefreshControl, ScrollView, View } from "react-native";

import type { Collection, CookLog } from "@/shared/types";
import { CookRow } from "@/components/cook-wall";
import { PacketGrid } from "@/components/lists";
import { Sheet } from "@/components/sheet";
import { SignInPrompt } from "@/components/sign-in-prompt";
import { Button, Chip, Empty, Failed, IconButton, Input, RowsSkeleton, Strip, T } from "@/components/ui";
import { api, errorText } from "@/lib/api";
import { usePull, useViewer, type Viewer } from "@/lib/hooks";
import { openSheet } from "@/lib/sheets";
import { GUTTER, useTheme } from "@/lib/theme";
import { toast } from "@/lib/toast";

export default function BoxScreen() {
  const { viewer } = useViewer();
  return viewer ? <Box viewer={viewer} /> : <SignInPrompt title="Recipe box" body="Log in to keep the recipes you mean to make, and the ones you already did." />;
}

function Box({ viewer }: { viewer: Viewer }) {
  const c = useTheme();
  const qc = useQueryClient();
  const [shelf, setShelf] = useState("saved");
  const [naming, setNaming] = useState<{ id?: string; name: string } | null>(null);
  const [pending, setPending] = useState(false);
  const box = useQuery({ queryKey: ["box", viewer.id], queryFn: () => api<{ items: Collection[]; counts: { saved: number; cooked: number } }>("/me/collections") });
  const cooked = useQuery({ queryKey: ["shelf", viewer.id, "cooked"], queryFn: () => api<{ items: CookLog[] }>(`/users/${viewer.username}/cooked?limit=100`), enabled: shelf === "cooked" });
  const pull = usePull("box", "shelf");
  const custom = box.data?.items.find((s) => s.id === shelf);
  const count = (n?: number) => (n === undefined ? "" : ` ${n}`);

  async function saveName() {
    if (!naming?.name.trim()) return;
    setPending(true);
    try {
      const s = await api<Collection>(naming.id ? `/me/collections/${naming.id}` : "/me/collections", { method: naming.id ? "PATCH" : "POST", json: { name: naming.name.trim() } });
      await qc.invalidateQueries({ queryKey: ["box"] });
      if (!naming.id) setShelf(s.id);
      setNaming(null);
    } catch (e) {
      toast.error(errorText(e, "Couldn't save that shelf."));
    } finally {
      setPending(false);
    }
  }
  const remove = (s: Collection) =>
    Alert.alert(`Take down “${s.name}”?`, "The recipes stay in Saved.", [
      { text: "Keep it", style: "cancel" },
      {
        text: "Take down",
        style: "destructive",
        onPress: () =>
          api(`/me/collections/${s.id}`, { method: "DELETE" })
            .then(() => {
              setShelf("saved");
              return qc.invalidateQueries({ queryKey: ["box"] });
            })
            .catch((e) => toast.error(errorText(e))),
      },
    ]);

  const header = (
    <View style={{ gap: 13, paddingBottom: 14 }}>
      <T color={c.ink2}>The ones you keep meaning to make, and the ones you already did. Your shelves are private.</T>
      <Strip>
        <Chip label={`Saved${count(box.data?.counts.saved)}`} on={shelf === "saved"} onPress={() => setShelf("saved")} />
        <Chip label={`Cooked${count(box.data?.counts.cooked)}`} on={shelf === "cooked"} onPress={() => setShelf("cooked")} />
        {box.data?.items.map((s) => (
          <Chip key={s.id} label={`${s.name} ${s.count}`} on={shelf === s.id} onPress={() => setShelf(s.id)} />
        ))}
        <Chip label="New shelf" icon={(f) => <Plus size={15} color={f} weight="bold" />} onPress={() => setNaming({ name: "" })} />
      </Strip>
      {custom ? (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <T variant="title" style={{ flex: 1 }}>
            {custom.name}
          </T>
          <IconButton
            label="Shelf options"
            onPress={() =>
              openSheet({
                kind: "menu",
                title: custom.name,
                items: [
                  { label: "Rename", onPress: () => setNaming({ id: custom.id, name: custom.name }) },
                  { label: "Take down this shelf", danger: true, onPress: () => remove(custom) },
                ],
              })
            }
          >
            <DotsThree size={27} color={c.ink} weight="bold" />
          </IconButton>
        </View>
      ) : null}
    </View>
  );

  return (
    <>
      {shelf === "cooked" ? (
        <ScrollView contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: 40 }} refreshControl={<RefreshControl refreshing={pull.refreshing} onRefresh={pull.onRefresh} tintColor={c.ink2} />}>
          {header}
          {cooked.isPending ? (
            <RowsSkeleton n={3} />
          ) : cooked.isError ? (
            <Failed error={cooked.error} onRetry={() => cooked.refetch()} />
          ) : cooked.data.items.length ? (
            cooked.data.items.map((l) => <CookRow key={l.id} log={l} />)
          ) : (
            <Empty title="No cooks in here yet" action={{ label: "Find something to cook", onPress: () => router.push("/fridge") }}>
              Made something from here? Tap “I made this” on the recipe and it goes in the box, splashes and all.
            </Empty>
          )}
        </ScrollView>
      ) : (
        <PacketGrid
          key={shelf}
          queryKey={["shelf", viewer.id, shelf]}
          path={shelf === "saved" ? "/me/saved?limit=18" : `/me/collections/${shelf}`}
          header={header}
          {...pull}
          empty={
            custom ? (
              <Empty title="An empty shelf">Tap the bookmark on a recipe, then tick this shelf.</Empty>
            ) : (
              <Empty title="Nothing put by" action={{ label: "Browse recipes", onPress: () => router.push("/") }}>
                Tap the bookmark on any recipe to keep it here. You can sort them onto your own shelves too.
              </Empty>
            )
          }
        />
      )}
      {naming ? (
        <Sheet title={naming.id ? "Rename this shelf" : "New shelf"} onClose={() => setNaming(null)}>
          <Input value={naming.name} onChangeText={(name) => setNaming({ ...naming, name })} autoFocus maxLength={40} placeholder="Exam week" accessibilityLabel="Shelf name" onSubmitEditing={saveName} style={{ marginBottom: 12 }} />
          <Button label={naming.id ? "Rename" : "Put it up"} onPress={saveName} pending={pending} disabled={!naming.name.trim()} />
        </Sheet>
      ) : null}
    </>
  );
}
