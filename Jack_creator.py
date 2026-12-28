# Life Exp
# modules/jack_creator.py
# SHD.CRE.JACK - Jack / Creator
# Follows Pearo's group in field. Side quests SEEN.
# Work directly impacts group in missions.
# Creates deity parts from need. NOT a mirror.
# Interlinks: quests.py, deity.py, frame.py, thought.py,
# touch.py, population.py via shared GameState in main.py

class JackCreator:
    def __init__(self):
        self.name = "Jack"
        self.alias = "Creator"
        self.serial = "SHD.CRE.JACK"

        # Layers: FG foreground, F foreshadow, S subdimension, C celestial
        self.layer = "F/S"
        self.visible = 0.0
        self.reveal_stage = 1  # 1 seen stranger, 2 pattern, 3 near contact,
                               # 4 sighting, 5 recognition, 6 integration

        self.position = {"x": 0, "y": 0, "z": 0, "r": 0}
        self.following = True
        self.mode = "follow"  # follow, side_quest, create, primary_quest

        self.creator_log = []        # CRE.LOG positive control
        self.side_quests_done = []   # Q.SIDE.GROUP, seen
        self.primary_quests = []     # Q.PRIM.CRE
        self.deity_parts_created = []

    # ---------- INTERLINK ----------
    def bind(self, state):
        """Plug into GameState. All modules share same objects."""
        self.state = state
        self.group = state.group
        self.quests = state.quests
        self.deity = state.deity
        self.frame = state.frame
        self.thought = state.thought
        self.touch_system = state.touch
        self.population = state.population
        return self

    # ---------- FIELD FOLLOW ----------
    def follow_group(self):
        gp = self.group["position"]
        self.position = {"x": gp["x"], "y": gp["y"],
                         "z": gp["z"], "r": gp["r"] + 1}
        self.mode = "follow"
        return {
            "shadow_solid": self.group["directness"] == 3,
            "visible": self.visible,
            "reveal_stage": self.reveal_stage,
        }

    # ---------- DIRECT GROUP IMPACT ----------
    def impact_group(self, created_part=None, quest=None):
        impact = {"group": [], "mission": [], "frame": [], "population": []}

        if quest:
            self.group["directness"] = min(3, self.group["directness"] + 1)
            self.group["attitude"] = "trusting_stranger"
            impact["group"].append("directness_up")
            impact["mission"].append("node_opened_for_group")

            # Population interlink: witnessed work changes attitude
            if hasattr(self, "population"):
                self.population.shift_attitude("trusting", amount=1)
                impact["population"].append("attitude_trusting")

        if created_part:
            part, touch = created_part["part"], created_part["touch"]

            # Deity + Frame interlink
            self.deity.add_part(created_part)
            self.frame.slot(touch)

            self.group["frame_touches"].append(touch)
            self.group["deity_parts"].append(part)

            effects = {
                "HAND_OPEN":       "group_can_open_locked_nodes",
                "EYE_HORIZON":     "group_sees_E1_nodes_at_distance",
                "CHEST_RESTORE":   "group_mend_over_time_in_zone",
                "BACK_FORESHADOW": "group_sees_F_layer_before_entering",
                "FEET_ANCHOR":     "group_not_pulled_by_dream_jump",
                "MOUTH_ANSWER":    "group_QUE_thought_unlocks_hidden",
                "SKIN_PURIFY":     "group_resists_S_corruption",
            }
            effect = effects.get(part, "unknown_impact")
            self.group["active_effects"].append(effect)
            impact["frame"].append(touch)
            impact["mission"].append(effect)

        self.log("group_impact", str(impact["mission"]), self.group["attitude"])
        return impact

    # ---------- SIDE QUESTS, SEEN ----------
    def do_side_quest(self, quest):
        if quest["completed"]:
            return None

        self.mode = "side_quest"
        self.layer = "FG"  # seen in foreground, in field

        # Touch interlink: S layer touch, subconscious enforcer check
        touch_result = self.touch_system.apply(
            quest.get("touch", "S.TCH.001"),
            quest.get("node"),
            self.group["directness"],
        )

        quest["completed"] = True
        quest["completed_by"] = self.serial
        quest["witnessed"] = True
        quest["credit_given"] = True
        quest["touch_result"] = touch_result

        self.side_quests_done.append(quest["id"])
        self.visible = min(0.75, self.visible + 0.10)
        self.update_reveal_stage(perceiver_present=True)

        impact = self.impact_group(quest=quest)
        self.log("side_quest_seen", quest["id"], quest.get("action", ""))

        return {
            "seen": True,
            "action": quest.get("action"),
            "group_thinks": quest.get("group_thinks",
                                      "stranger / deity / future Jack"),
            "truth": "Jack Creator",
            "impact": impact,
            "visible": self.visible,
            "reveal_stage": self.reveal_stage,
        }

    # ---------- CREATOR PRIMARY, SUPPORTS PEARO PRIMARY ----------
    def do_primary_quest(self, pearo_quest):
        """Pearo primary = deity build. His primary prep/tests it."""
        self.mode = "primary_quest"
        quest = {
            "id": f"Q.PRIM.CRE.{len(self.primary_quests)+1:03d}",
            "supports": pearo_quest["id