#pragma once
#include "interfaces.h"
#include "constants.h"
#include "decimal.h"
#include <cstdint>
#include <vector>
#include <array>


class Achievements : public ISerializable {
    public:
        inline static constexpr int ROWS = 7;
        inline static constexpr int COUNT = ROWS * 8;

        inline static const std::vector<int> afterTickAchievements = {
            24, 31, 42, 43, 44, 45, 46
        };

    private:
        std::array<uint8_t, ROWS> bitmasks = {};
        uint16_t marathon1 = 0;

    public:
        Achievements() = default;
        Achievements(const json& j);
        bool isUnlocked(int id) const;
        
        void unlockAchievement(int id);

        static int idToIndex(int id);
        static int indexToId(int index);
        int achCount() const;

        Decimal calcBonus() const;
        static Decimal getDefault(int id);
        Decimal effectOrDefault(int id, Decimal arg=DC::D0) const;

        void incrementMarathon1Timer(int ms) {marathon1 += ms;}
        void resetMarathon1Timer() {marathon1 = 0;}
        bool checkMarathon1Timer() const {return marathon1 >= 30000;}

        json to_json() const override;
        void from_json(const json& j) override;
};
