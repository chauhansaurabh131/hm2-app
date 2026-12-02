import React, {useState} from 'react';
import {SafeAreaView} from 'react-native-safe-area-context';
import {
  Image,
  View,
  Pressable,
  Modal,
  Text,
  TouchableOpacity,
  ScrollView,
} from 'react-native';

import Svg, {Defs, LinearGradient, Stop, Rect, Circle} from 'react-native-svg';

import {fontFamily, fontSize, hp, wp} from '../../utils/helpers';
import {icons} from '../../assets';

const DemoCode = () => {
  const [showModal, setShowModal] = useState(false);

  // ==============================
  // MATCH DATA
  // ==============================
  const matchData = {
    firstUserImage:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330',

    secondUserImage:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e',

    name: 'Rohan',

    compatibility: 85,

    verified: true,

    lookingFor: 'Actively looking',
  };

  // ==============================
  // PARTNER PREFERENCE DATA
  // ==============================
  const partnerPreferences = [
    {
      id: 1,
      icon: icons.matches_warning_Icon,
      iconColor: '#EA580C',
      iconBackground: '#FFF7ED',
      label: 'Religion',
      value: 'Hindu',
      description: '',
    },
    {
      id: 2,
      icon: icons.up_Down_Arrow_Icon,
      iconColor: '#6366F1',
      iconBackground: '#EEF2FF',
      label: 'Height Range',
      value: '4.5 to 5.3 ft',
      description: 'He is 5.8 ft (Within your ±5” tolerance)',
    },
    {
      id: 3,
      icon: icons.match_Calender_Icon,
      iconColor: '#3B82F6',
      iconBackground: '#EFF6FF',
      label: 'Age Preference',
      value: '27 – 34 Years',
      description: 'Rohan is 29 years old',
    },
    {
      id: 4,
      icon: icons.matches_Payment_Icon,
      iconColor: '#14B8A6',
      iconBackground: '#F1EFFF',
      label: 'Income',
      value: '10 - 20 Lacs',
      description: '',
    },

    {
      id: 5,
      icon: icons.match_Weight_Icon,
      iconColor: '#14B8A6',
      iconBackground: '#F0FDFA',
      label: 'Weight',
      value: '52 to 68 kg',
      description: '',
    },
    {
      id: 6,
      icon: icons.match_Caste_Icon,
      iconColor: '#FAF5FF',
      iconBackground: '#FAF5FF',
      label: 'Caste',
      value: 'Patel',
      description: '',
    },
    {
      id: 7,
      icon: icons.match_Location_Icon,
      iconColor: '#F43F5E',
      iconBackground: '#FFF1F2',
      label: 'Preferred City',
      value: 'Delhi, Mumbai, Uttar Pradesh',
      description: '',
    },
    {
      id: 8,
      icon: icons.match_Preferred_Icon,
      iconColor: '#06B6D4',
      iconBackground: '#ECFEFF',
      label: 'Preferred State',
      value: 'Gujarat, Rajasthan, Goa',
      description: '',
    },
    {
      id: 9,
      icon: icons.matches_Interests_Icon,
      iconColor: '#06B6D4',
      iconBackground: '#F5FFEC',
      label: 'Preferred Country',
      value: 'India, USA, UK',
      description: '',
    },
    {
      id: 10,
      icon: icons.matches_Diet_Icon,
      iconColor: '#06B6D4',
      iconBackground: '#ECEFFF',
      label: 'Preferred Country',
      value: 'India, USA, UK',
      description: '',
    },
  ];

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: '#FFFFFF',
      }}>
      {/* =========================================
          OPEN MODAL BUTTON
      ========================================= */}
      <View
        style={{
          height: hp(150),
          backgroundColor: '#000000',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Pressable
          onPress={() => setShowModal(true)}
          style={({pressed}) => ({
            opacity: pressed ? 0.7 : 1,
            transform: [
              {
                scale: pressed ? 0.95 : 1,
              },
            ],
          })}>
          <Image
            source={icons.gradient_Cancel_Btn}
            style={{
              width: hp(80),
              height: hp(80),
              resizeMode: 'contain',
            }}
          />
        </Pressable>
      </View>

      {/* =========================================
          MATCH MODAL
      ========================================= */}
      <Modal
        visible={showModal}
        transparent={false}
        animationType="fade"
        onRequestClose={() => setShowModal(false)}>
        <SafeAreaView
          style={{
            flex: 1,
            backgroundColor: '#FFFFFF',
          }}>
          {/* =========================================
              HEADER
          ========================================= */}
          <View
            style={{
              height: hp(52),
              paddingHorizontal: wp(20),
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
            {/* LOGO + TITLE */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
              }}>
              <View
                style={{
                  width: hp(8),
                  height: hp(8),
                  borderRadius: hp(10),
                  backgroundColor: '#7045EB',
                }}
              />

              <Text
                style={{
                  marginLeft: wp(8),
                  fontSize: fontSize(12),
                  fontFamily: fontFamily.poppins700,
                  color: '#7045EB',
                }}>
                HAPMEET MATRIMONY
              </Text>
            </View>

            {/* CLOSE BUTTON */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setShowModal(false)}
              style={{
                width: hp(32),
                height: hp(32),
                borderRadius: hp(20),
                backgroundColor: '#E2E8F0CC',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Image
                source={icons.date_cancel_icon}
                style={{
                  width: hp(10),
                  height: hp(10),
                  resizeMode: 'contain',
                  tintColor: '#475569',
                }}
              />
            </TouchableOpacity>
          </View>

          {/* =========================================
              SCROLLABLE CONTENT
          ========================================= */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingBottom: hp(100),
            }}>
            {/* =========================================
                MATCH CARD
            ========================================= */}
            <View
              style={{
                height: hp(200),
                marginHorizontal: wp(20),
                marginTop: hp(8),
                borderRadius: hp(24),
                overflow: 'hidden',
                position: 'relative',
                borderWidth: 1,
                borderColor: '#FFE4E6',
              }}>
              {/* GRADIENT BACKGROUND */}
              <Svg
                width="100%"
                height="100%"
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                }}>
                <Defs>
                  <LinearGradient
                    id="matchGradient"
                    x1="0%"
                    y1="100%"
                    x2="100%"
                    y2="0%">
                    <Stop offset="0%" stopColor="#DDD6FE" stopOpacity="1" />

                    <Stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />

                    <Stop offset="100%" stopColor="#FECDD3" stopOpacity="1" />
                  </LinearGradient>
                </Defs>

                <Rect
                  x="0"
                  y="0"
                  width="100%"
                  height="100%"
                  rx={24}
                  fill="url(#matchGradient)"
                />
              </Svg>

              {/* =========================================
                  COMPATIBILITY BADGE
              ========================================= */}
              <View
                style={{
                  alignSelf: 'center',
                  height: hp(28),
                  paddingHorizontal: wp(20),
                  marginTop: hp(20),
                  borderRadius: hp(20),
                  backgroundColor: 'rgba(255,255,255,0.65)',
                  borderWidth: hp(1),
                  borderColor: '#FFB8C6',
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <Text
                  style={{
                    fontSize: fontSize(12),
                    fontFamily: fontFamily.poppins700,
                    color: '#F43F5E',
                  }}>
                  ♥
                </Text>

                <Text
                  style={{
                    marginLeft: wp(6),
                    fontSize: fontSize(11),
                    fontFamily: fontFamily.poppins700,
                    color: '#E11D48',
                  }}>
                  High Compatibility Score
                </Text>
              </View>

              {/* =========================================
                  PHOTOS + MATCH SCORE
              ========================================= */}
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: hp(15),
                }}>
                {/* TWO PROFILE IMAGES */}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    position: 'relative',
                  }}>
                  {/* FIRST IMAGE */}
                  <View
                    style={{
                      width: hp(64),
                      height: hp(64),
                      borderRadius: hp(29),
                      borderWidth: hp(3),
                      borderColor: '#FFFFFF',
                      overflow: 'hidden',
                      backgroundColor: '#EEEEEE',
                      zIndex: 2,
                      elevation: 3,
                    }}>
                    <Image
                      source={{
                        uri: matchData.firstUserImage,
                      }}
                      style={{
                        width: '100%',
                        height: '100%',
                      }}
                      resizeMode="cover"
                    />
                  </View>

                  {/* SECOND IMAGE */}
                  <View
                    style={{
                      width: hp(64),
                      height: hp(64),
                      borderRadius: hp(29),
                      borderWidth: hp(3),
                      borderColor: '#FFFFFF',
                      overflow: 'hidden',
                      backgroundColor: '#EEEEEE',
                      marginLeft: wp(-12),
                      zIndex: 1,
                      elevation: 2,
                    }}>
                    <Image
                      source={{
                        uri: matchData.secondUserImage,
                      }}
                      style={{
                        width: '100%',
                        height: '100%',
                      }}
                      resizeMode="cover"
                    />
                  </View>
                </View>

                {/* DIVIDER */}
                <View
                  style={{
                    width: 1,
                    height: hp(50),
                    backgroundColor: '#D6D9E0',
                    marginHorizontal: wp(10),
                  }}
                />

                {/* MATCH CIRCLE */}
                <View
                  style={{
                    width: hp(64),
                    height: hp(64),
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  <Svg
                    width={hp(62)}
                    height={hp(62)}
                    style={{
                      position: 'absolute',
                    }}>
                    <Circle
                      cx={hp(31)}
                      cy={hp(31)}
                      r={hp(28)}
                      stroke="#E5E7EB"
                      strokeWidth={hp(5)}
                      fill="transparent"
                    />

                    <Circle
                      cx={hp(31)}
                      cy={hp(31)}
                      r={hp(28)}
                      stroke="#F43F5E"
                      strokeWidth={hp(5)}
                      fill="transparent"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * hp(28)}`}
                      strokeDashoffset={
                        2 *
                        Math.PI *
                        hp(28) *
                        (1 - matchData.compatibility / 100)
                      }
                      transform={`rotate(-90 ${hp(31)} ${hp(31)})`}
                    />
                  </Svg>

                  <Text
                    style={{
                      fontSize: fontSize(16),
                      fontFamily: fontFamily.poppins700,
                      color: '#111827',
                      lineHeight: hp(18),
                    }}>
                    {matchData.compatibility}%
                  </Text>

                  <Text
                    style={{
                      fontSize: fontSize(7),
                      fontFamily: fontFamily.poppins600,
                      color: '#F43F5E',
                      lineHeight: hp(9),
                    }}>
                    MATCH
                  </Text>
                </View>
              </View>

              {/* MATCH TITLE */}
              <Text
                numberOfLines={1}
                style={{
                  textAlign: 'center',
                  marginTop: hp(7),
                  fontSize: fontSize(18),
                  fontFamily: fontFamily.poppins700,
                  color: '#111827',
                }}>
                You & {matchData.name} Matched
              </Text>

              {/* VERIFIED */}
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: hp(1),
                }}>
                {matchData.verified && (
                  <View
                    style={{
                      width: hp(13),
                      height: hp(13),
                      borderRadius: hp(7),
                      backgroundColor: '#10B981',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: wp(5),
                    }}>
                    <Text
                      style={{
                        color: '#FFFFFF',
                        fontSize: fontSize(8),
                        fontFamily: fontFamily.poppins700,
                      }}>
                      ✓
                    </Text>
                  </View>
                )}

                <Text
                  style={{
                    fontSize: fontSize(10),
                    fontFamily: fontFamily.poppins400,
                    color: '#64748B',
                  }}>
                  Verified Profile
                </Text>

                <Text
                  style={{
                    marginHorizontal: wp(5),
                    color: '#94A3B8',
                    fontSize: fontSize(10),
                  }}>
                  •
                </Text>

                <Text
                  style={{
                    fontSize: fontSize(10),
                    fontFamily: fontFamily.poppins400,
                    color: '#64748B',
                  }}>
                  {matchData.lookingFor}
                </Text>
              </View>
            </View>

            {/* =========================================
                PARTNER PREFERENCE HEADER
            ========================================= */}
            <View
              style={{
                marginHorizontal: wp(20),
                marginTop: hp(16),
                flexDirection: 'row',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
              }}>
              <View
                style={{
                  flex: 1,
                }}>
                <Text
                  style={{
                    fontSize: fontSize(14),
                    fontFamily: fontFamily.poppins700,
                    color: '#111827',
                  }}>
                  Partner Preference Match
                </Text>

                <Text
                  style={{
                    fontSize: fontSize(11),
                    fontFamily: fontFamily.poppins400,
                    color: '#64748B',
                  }}>
                  Based on your mutual profile criteria
                </Text>
              </View>

              {/* MATCH COUNT */}
              <View
                style={{
                  minWidth: wp(70),
                  height: hp(24),
                  paddingHorizontal: wp(10),
                  borderRadius: hp(20),
                  backgroundColor: '#ECFDF5',
                  borderWidth: hp(1),
                  borderColor: '#A7F3D0',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <Text
                  style={{
                    fontSize: fontSize(11),
                    fontFamily: fontFamily.poppins700,
                    color: '#047857',
                  }}>
                  7 of 8 Matched
                </Text>
              </View>
            </View>

            {/* =========================================
                PREFERENCE CARDS
            ========================================= */}
            <View
              style={{
                marginHorizontal: wp(20),
                marginTop: hp(10),
              }}>
              {partnerPreferences.map(item => (
                <View
                  key={item.id}
                  style={{
                    minHeight: hp(64),
                    marginBottom: hp(10),
                    paddingHorizontal: wp(10),
                    paddingVertical: hp(10),
                    borderRadius: hp(14),
                    backgroundColor: '#FFFFFF',
                    borderWidth: hp(1),
                    borderColor: '#E5E7EB',
                    flexDirection: 'row',
                    alignItems: 'center',
                    shadowColor: '#000000',
                    shadowOffset: {
                      width: 0,
                      height: 1,
                    },
                    shadowOpacity: 0.04,
                    shadowRadius: 2,
                    elevation: 1,
                  }}>
                  {/* ICON */}
                  <View
                    style={{
                      width: hp(36),
                      height: hp(36),
                      borderRadius: hp(12),
                      backgroundColor: item.iconBackground,
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: wp(10),
                    }}>
                    <Image
                      source={item.icon}
                      style={{
                        width: hp(16),
                        height: hp(16),
                        resizeMode: 'contain',
                      }}
                    />
                  </View>

                  {/* DETAILS */}
                  <View
                    style={{
                      flex: 1,
                      paddingRight: wp(8),
                    }}>
                    <Text
                      style={{
                        fontSize: fontSize(11),
                        fontFamily: fontFamily.poppins400,
                        color: '#94A3B8',
                      }}>
                      {item.label}
                    </Text>

                    <Text
                      numberOfLines={4}
                      style={{
                        fontSize: fontSize(14),
                        fontFamily: fontFamily.poppins700,
                        color: '#0F172A',
                      }}>
                      {item.value}
                    </Text>

                    {/*{item.description ? (*/}
                    {/*  <Text*/}
                    {/*    numberOfLines={1}*/}
                    {/*    style={{*/}
                    {/*      fontSize: fontSize(11),*/}
                    {/*      fontFamily: fontFamily.poppins400,*/}
                    {/*      color: '#64748B',*/}
                    {/*    }}>*/}
                    {/*    {item.description}*/}
                    {/*  </Text>*/}
                    {/*) : null}*/}
                  </View>

                  {/* MATCH BADGE */}

                  <View
                    style={{
                      height: hp(24),
                      paddingHorizontal: wp(12),
                      borderRadius: hp(50),
                      backgroundColor: '#ECFDF5',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexDirection: 'row',
                    }}>
                    <Image
                      source={icons.simple_Check_Icon}
                      style={{
                        width: hp(8),
                        height: hp(8),
                        resizeMode: 'contain',
                      }}
                    />

                    <Text
                      style={{
                        marginLeft: wp(5),
                        fontSize: fontSize(12),
                        fontFamily: fontFamily.poppins700,
                        color: '#047857',
                      }}>
                      Match
                    </Text>
                  </View>

                  {/*<View*/}
                  {/*  style={{*/}
                  {/*    height: hp(24),*/}
                  {/*    paddingHorizontal: wp(12),*/}
                  {/*    borderRadius: hp(50),*/}
                  {/*    backgroundColor: '#ECFDF5',*/}
                  {/*    alignItems: 'center',*/}
                  {/*    justifyContent: 'center',*/}
                  {/*    flexDirection: 'row',*/}
                  {/*  }}>*/}
                  {/*  <Text*/}
                  {/*    style={{*/}
                  {/*      fontSize: fontSize(12),*/}
                  {/*      fontFamily: fontFamily.poppins700,*/}
                  {/*      color: '#047857',*/}
                  {/*    }}>*/}
                  {/*    ✓ Match*/}
                  {/*  </Text>*/}
                  {/*</View>*/}
                </View>
              ))}
            </View>

            {/* =========================================
                ALGORITHM INFO BOX
            ========================================= */}
            <View
              style={{
                marginHorizontal: wp(20),
                marginTop: hp(12),
                minHeight: hp(58),
                borderRadius: hp(14),
                backgroundColor: '#F2F5F8',
                borderWidth: hp(1),
                borderColor: '#E2E8F0',
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: wp(10),
                paddingVertical: hp(8),
              }}>
              {/* ICON */}
              <View
                style={{
                  width: hp(36),
                  height: hp(36),
                  borderRadius: hp(12),
                  backgroundColor: '#9333EA',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: wp(10),
                }}>
                <Image
                  source={icons.starIcon}
                  style={{
                    width: hp(16),
                    height: hp(16),
                    resizeMode: 'contain',
                    tintColor: 'white',
                  }}
                />
              </View>

              {/* TEXT */}
              <Text
                style={{
                  flex: 1,
                  fontSize: fontSize(10),
                  lineHeight: hp(14),
                  fontFamily: fontFamily.poppins400,
                  color: '#475569',
                }}>
                Match algorithms evaluate horoscope, lifestyle,{'\n'}and
                lifestyle habits alongside partner{'\n'}preferences for lifelong
                compatibility.
              </Text>
            </View>
          </ScrollView>

          {/* =========================================
              BOTTOM ACTION BAR
          ========================================= */}
          <View
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              minHeight: hp(62),
              backgroundColor: '#FFFFFF',
              borderTopWidth: hp(1),
              borderTopColor: '#F1F5F9',
              paddingHorizontal: wp(20),
              paddingVertical: hp(8),
              flexDirection: 'row',
              alignItems: 'center',
              borderColor: '#E2E8F0',
            }}>
            {/* SEND REQUEST */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => {
                console.log('Send Request');
              }}
              style={{
                flex: 1,
                height: hp(44),
                borderRadius: hp(25),
                backgroundColor: '#7045EB',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Text
                style={{
                  color: '#FFFFFF',
                  fontSize: fontSize(13),
                  fontFamily: fontFamily.poppins600,
                }}>
                Send Request
              </Text>

              <Text
                style={{
                  color: '#FFFFFF',
                  fontSize: fontSize(18),
                  fontFamily: fontFamily.poppins700,
                  marginLeft: wp(12),
                }}>
                ➤
              </Text>
            </TouchableOpacity>

            {/* HEART BUTTON */}
            <TouchableOpacity
              activeOpacity={0.8}
              style={{
                width: hp(44),
                height: hp(44),
                marginLeft: wp(8),
                borderRadius: hp(22),
                backgroundColor: '#FFFFFF',
                borderWidth: 1,
                borderColor: '#D8C7FF',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Text
                style={{
                  fontSize: fontSize(22),
                  color: '#7045EB',
                  lineHeight: hp(24),
                }}>
                ♡
              </Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

export default DemoCode;
