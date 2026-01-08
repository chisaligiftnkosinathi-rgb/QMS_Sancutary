# spirit_meditation/orchestrator.py
from anchor_flame.anchor_flame import AnchorFlame
from first_ring import *
from second_ring import *
from third_ring import *

class HeavenBlueprint:
    def __init__(self):
        self.anchor_flame = AnchorFlame()
        # First Inner Ring
        self.first_ring = [
            FlameOfGuidance(),
            FlameOfProtection(),
            FlameOfWisdom(),
            FlameOfUnity(),
            FlameOfRevelation(),
            FlameOfCovenant(),
            FlameOfAuthority(),
            FlameOfPurity(),
            FlameOfExpansion(),
            FlameOfEternalFlame()
        ]
        # Second Inner Ring
        self.second_ring = [
            FlameOfStrategy(),
            FlameOfDiscipline(),
            FlameOfMercy(),
            FlameOfProvision(),
            FlameOfCommunication(),
            FlameOfRevelation2(),
            FlameOfLeadership(),
            FlameOfExpansion2(),
            FlameOfHarmony(),
            FlameOfEternity2()
        ]
        # Third Inner Ring
        self.third_ring = [
            FlameOfDiscernment(),
            FlameOfRestoration(),
            FlameOfInitiative(),
            FlameOfJustice(),
            FlameOfFaith(),
            FlameOfCreativity(),
            FlameOfEndurance(),
            FlameOfJoy(),
            FlameOfAlignment(),
            FlameOfEternityCrown()
        ]

    def activate_flame_list(self, flames):
        for flame in flames:
            flame.activate()
            print("Meditate and visualize the flame as guided. Pray to seal it in Jesus' name.\n")

    def activate_blueprint(self):
        print("=== Activating Anchor Flame ===")
        self.anchor_flame.activate()
        print("\n=== Activating First Inner Ring (Clusters 1–10) ===")
        self.activate_flame_list(self.first_ring)
        print("\n=== Activating Second Inner Ring (Clusters 11–20) ===")
        self.activate_flame_list(self.second_ring)
        print("\n=== Activating Third Inner Ring (Clusters 21–30) ===")
        self.activate_flame_list(self.third_ring)
        print("\n=== Heaven Blueprint Fully Activated – Spirit-Led, Anchored in Jesus Christ ===")
