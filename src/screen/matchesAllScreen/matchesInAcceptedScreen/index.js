import React, {useEffect, useRef, useState} from 'react';
import {
  Text,
  FlatList,
  View,
  Image,
  Alert,
  TouchableOpacity,
  Share,
  Clipboard,
  Modal,
  TextInput,
  ActivityIndicator,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
  Rect,
  Circle,
} from 'react-native-svg';
import {useDispatch, useSelector} from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {icons, images} from '../../../assets';
import LinearGradient from 'react-native-linear-gradient';
import {fontFamily, fontSize, hp, wp} from '../../../utils/helpers';
import {useNavigation} from '@react-navigation/native';
import {createShimmerPlaceholder} from 'react-native-shimmer-placeholder';
import {colors} from '../../../utils/colors';
import RBSheet from 'react-native-raw-bottom-sheet';
import Toast from 'react-native-toast-message';
import {
  accepted_Decline_Request,
  non_friend_Blocked,
} from '../../../actions/homeActions';
import axios from 'axios';
import {style} from './style';
import ProfileAvatar from '../../../components/letterProfileComponent';
import {BASE_URL} from '../../../utils/constants';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

const MatchesInAcceptedScreen = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [hasMoreData, setHasMoreData] = useState(true);
  const [selectedFirstName, setSelectedFirstName] = useState('');
  const [selectedUniqueId, setSelectedUniqueId] = useState('');
  const [blockedFriendId, setBlockedFriendId] = useState('');
  const [allDataShare, setAllDataShare] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [isBlockModalVisible, setIsBlockModalVisible] = useState(false);
  const [reportReasons, setReportReasons] = useState([]);
  const [questionText, setQuestionText] = useState(
    'Why are you reporting this?',
  );
  const [isAboutClicked, setIsAboutClicked] = useState(false);
  const [aboutText, setAboutText] = useState('');
  const [isReportModalVisible, setReportModalVisible] = useState(false);
  const [isUnFriendModalVisible, setIsUnFriendModalVisible] = useState(false);
  const [percentageLoader, setPercentageLoader] = useState(null);
  const [percentageMatchData, setPercentageMatchData] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [step, setStep] = useState(1);

  const navigation = useNavigation();
  const dispatch = useDispatch();

  const {user} = useSelector(state => state.auth);
  const accessToken = user?.tokens?.access?.token;

  const Login_User_ID = user?.user?.id;

  const sheetRef = useRef(null);
  const ReportBottomSheetRef = useRef();

  // console.log(' === accessToken ===> ', accessToken);

  const closeModal = () => {
    setModalVisible(false);
  };

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const capitalizeFirstLetter = str => {
    if (!str) {
      return '';
    }
    return String(str)
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/_/g, ' ')
      .trim()
      .split(/\s+/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  const openModal = async item => {
    console.log(' === openModal___ ===> ', item?.friendList?._id);

    try {
      setSelectedUser(item?.friendList || item);
      setPercentageLoader(item._id);

      // Call the API to get match details
      const targetId = item?.friendList?._id || item?.user?._id || item?._id;
      const response = await fetch(
        `${BASE_URL}/api/v1/user/user/get-match-user/${targetId}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      const matchData = await response.json();

      if (response.ok) {
        console.log('Match data:', matchData);
        // Here you can process the match data and update your modal content
        // For example, you might want to store it in state:
        // setMatchDetails(matchData);
        setPercentageMatchData(matchData?.data?.[0] || matchData?.data || null);

        setPercentageLoader(null);
        setModalVisible(true); // Open the modal after data is fetched
        setStep(1); // Reset step to 1 when modal opens
      } else {
        console.error('Failed to fetch match data:', matchData);
        Alert.alert('Error', 'Failed to fetch match details');
      }
    } catch (error) {
      console.error('Error fetching match data:', error);
      Alert.alert('Error', 'Failed to fetch match details');
    } finally {
      setLoading(false); // Hide loading indicator
      setPercentageLoader(null);
    }
  };

  const openBottomSheet = () => {
    sheetRef.current.close();
    if (Platform.OS === 'ios') {
      setTimeout(() => {
        ReportBottomSheetRef.current.open();
      }, 200);
    } else {
      ReportBottomSheetRef.current.open();
    }
  };

  // Function to fetch data from the API
  const fetchData = async (pageNumber = 1) => {
    if (!hasMoreData) {
      return;
    }

    try {
      console.log('Fetching data for page:', pageNumber);

      const response = await fetch(
        `${BASE_URL}/api/v1/user/friend/get-frd-mobile?page=${pageNumber}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      const json = await response.json();
      console.log('API response:', json);

      const newData = json?.data?.results?.flat() || [];

      if (newData.length === 0) {
        console.log('No data found for this page.');
        setHasMoreData(false);
      } else {
        // console.log('Fetched data:', newData); // Log fetched data
        setData(prevData => [...prevData, ...newData]);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      Alert.alert('Error', 'Failed to fetch data. Please try again.');
    } finally {
      setLoading(false);
      setIsFetchingMore(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const loadMoreData = () => {
    if (!isFetchingMore && hasMoreData) {
      setIsFetchingMore(true);
      setPage(prevPage => {
        const nextPage = prevPage + 1;
        fetchData(nextPage);
        return nextPage;
      });
    }
  };

  const addToShortlist = async shortlistId => {
    try {
      const response = await axios.post(
        `${BASE_URL}/api/v1/user/shortlist/create-shortlist`,
        {shortlistId},
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );
      console.log('Shortlist created successfully:', response.data);

      // Correctly update nested friendList
      setData(prevData =>
        prevData.map(user =>
          user?.friendList?._id === shortlistId
            ? {
                ...user,
                friendList: {
                  ...user.friendList,
                  userShortListDetails: response.data.data,
                },
              }
            : user,
        ),
      );
      ShowToast();
    } catch (error) {
      console.error('Error adding to shortlist:', error);
      Alert.alert('Error', 'Failed to add to shortlist.');
    }
  };

  const removeFromShortlist = async shortlistId => {
    try {
      const response = await axios.delete(
        `${BASE_URL}/api/v1/user/shortlist/delete-short-list/${shortlistId}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      console.log('Shortlist removed successfully:', response.data?.data);

      setData(prevData =>
        prevData.map(user =>
          user.friendList?.userShortListDetails?.id === shortlistId
            ? {
                ...user,
                friendList: {
                  ...user.friendList,
                  userShortListDetails: {}, // or null
                },
              }
            : user,
        ),
      );
      RemoveShortlisted();
    } catch (error) {
      console.error('Error removing from shortlist:', error);
      Alert.alert('Error', 'Failed to remove from shortlist.');
    }
  };

  const ShowToast = () => {
    Toast.show({
      type: 'AddShortlisted',
      text1: 'Profile has been shortlisted',
      visibilityTime: 1000,
    });
  };

  const RemoveShortlisted = () => {
    Toast.show({
      type: 'RemoveShortlisted',
      text1: 'Shortlisted has been removed',
      visibilityTime: 1000,
    });
  };

  const CopyId = () => {
    Toast.show({
      type: 'Copied',
      text1: 'Your ID has been copied!',
      visibilityTime: 1000,
    });
  };

  // ON SHARE FUNCTION
  const handleShare = async userItem => {
    sheetRef.current?.close();

    const friendObj =
      userItem || selectedUser || allDataShare?.friendList || allDataShare || {};
    const profileId = friendObj?._id || blockedFriendId;

    if (!profileId) {
      Alert.alert('Error', 'Unable to find user profile to share.');
      return;
    }

    const userName = friendObj?.firstName
      ? `${friendObj?.firstName} ${friendObj?.lastName || ''}`.trim()
      : friendObj?.name
      ? friendObj?.name.trim()
      : selectedFirstName
      ? selectedFirstName.trim()
      : 'User';

    const appUsesType =
      friendObj?.appUsesType || friendObj?.userType || 'marriage';
    const role = friendObj?.role || friendObj?.userRole || 'user';

    const shareUrl = `https://stag.mntech.website/share/${profileId}?appUsesType=${appUsesType}&role=${role}`;
    const message = `Check out ${userName}'s profile on Hapmeet App: ${shareUrl}`;

    try {
      await Share.share({
        title: 'Hapmeet Profile Share',
        message: message,
        url: shareUrl,
      });
    } catch (error) {
      console.error('Error sharing profile link:', error);
    }
  };

  // COPY ID FUNCTION
  const onCopyIdPress = async selectedUniqueId => {
    await Clipboard.setString(selectedUniqueId);
    sheetRef.current.close();
    CopyId();
  };

  // BLOCKED USER FUNCTION
  const handleBlockProfilePress = () => {
    sheetRef.current.close();

    if (Platform.OS === 'ios') {
      setTimeout(() => {
        setIsBlockModalVisible(true);
      }, 200);
    } else {
      setIsBlockModalVisible(true);
    }
  };

  const handleConfirmBlock = () => {
    dispatch(
      non_friend_Blocked({friend: blockedFriendId, user: Login_User_ID}, () => {
        setIsBlockModalVisible(false);
      }),
    );
  };

  // SEND MESSAGE FUNCTION
  const onSendMessagePress = userData => {
    console.log(' === onSendMessagePress ===> ', userData);

    sheetRef.current.close();
    const activeRequestId = userData?._id || userData?.requestId || allDataShare?._id;
    const enrichedUserData = {
      ...userData,
      requestId: activeRequestId,
      friendshipRequestId: activeRequestId,
    };

    if (Platform.OS) {
      setTimeout(() => {
        navigation.navigate('ChatUserScreen', {
          userData: enrichedUserData,
        });
      }, 200);
    } else {
      navigation.navigate('ChatUserScreen', {
        userData: enrichedUserData,
      });
    }
  };

  const handleUnFriendPress = () => {
    sheetRef.current.close();

    if (Platform.OS === 'ios') {
      setTimeout(() => {
        setIsUnFriendModalVisible(true);
      }, 200);
    } else {
      setIsUnFriendModalVisible(true);
    }
  };

  // UN-FRIEND FUNCTION
  const handleConfirmUnFriend = () => {
    const friendId = allDataShare?.friendList?._id || allDataShare?.lastInitiatorUser;
    const myId = user?.user?._id || user?.user?.id;
    if (myId && friendId) {
      AsyncStorage.removeItem(`@chat_consent_req_${myId}_${friendId}`).catch(() => {});
      AsyncStorage.removeItem(`@chat_consent_${myId}_${friendId}`).catch(() => {});
    }
    dispatch(
      accepted_Decline_Request(
        {
          // user: allDataShare?.friendList?._id,
          user: allDataShare?.lastInitiatorUser,
          request: allDataShare?._id,
          status: 'removed',
        },
        () => {
          // navigation.navigate('HomeTabs');
          setIsUnFriendModalVisible(false);
        },
      ),
    );
  };

  // UN-FRIEND FUNCTION
  const handleCancelUnFriend = () => {
    setIsUnFriendModalVisible(false);
  };

  // Handler when "Inappropriate content" is clicked
  const handleInappropriateContent = () => {
    setReportReasons(prevReasons => [
      ...prevReasons,
      'Hate Speech or Discrimination',
      'Harmful Language',
      'Misinformation',
      'Spam or Irrelevant Content',
    ]);
    setQuestionText('How is it Inappropriate content?');
  };

  // Handler when "Harassment or bullying" is clicked
  const handleHarassmentOrBullying = () => {
    setReportReasons(prevReasons => [
      ...prevReasons,
      'Threats or Intimidation',
      'Hate Speech',
      'Sexual Harassment',
      'Discriminatory Harassment',
    ]);
    setQuestionText('How is it harassment or bullying?'); // Change question text after selecting this option
  };

  // Handler when "Fake Misleading Profile" is clicked
  const handleFakeMisleadingProfile = () => {
    setReportReasons(prevReasons => [
      ...prevReasons,
      'Fake Identity',
      'Suspicious Behavior',
      'Inactive or Duplicate Account',
      'Age Misrepresentation',
    ]);
    setQuestionText('How is it Fake or misleading profile?'); // Change question text after selecting this option
  };

  // Handler when "Spam or promotional content." is clicked
  const handleSpamPromotionalContent = () => {
    setReportReasons(prevReasons => [
      ...prevReasons,
      'Unsolicited Advertising',
      'Malware or Harmful Content',
      'Phishing or Fraudulent Links',
      'Irrelevant Promotional Content',
    ]);
    setQuestionText('How is it Spam or promotional content?'); // Change question text after selecting this option
  };

  // Handler when "Scams or fraudulent activity" is clicked
  const handleScamsFraudulentActivity = () => {
    setReportReasons(prevReasons => [
      ...prevReasons,
      'Romance Scams',
      'Phishing Attempts',
      'Job or Employment Scams',
      'Counterfeit Products',
    ]);
    setQuestionText('How is it Scams or fraudulent activity?'); // Change question text after selecting this option
  };

  const handleReportReasonClick = (reason, category) => {
    // Remove "How is it " from the category string
    const cleanedCategory = category.replace(/^How is it /, '').trim();

    console.log(
      `Selected Report Reason: ${reason}, Category: ${cleanedCategory}`,
    );

    // Close the bottom sheet
    ReportBottomSheetRef.current.close();

    // Call the API to submit the report
    const submitReport = async () => {
      try {
        const response = await fetch(
          `${BASE_URL}/api/v1/user/spam/create-spam`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${accessToken}`, // Access token from Redux or state
            },
            body: JSON.stringify({
              spamUserId: blockedFriendId, // Example spam user ID, update with actual ID if needed
              reason: cleanedCategory, // Use cleaned category as reason
              remark: reason, // Use the specific report reason (like "Hate Speech") as remark
            }),
          },
        );

        const data = await response.json();

        if (response.ok) {
          console.log('Report submitted successfully:', data);
          // Alert.alert('success', 'Report to User success.');
          setReportModalVisible(true);
        } else {
          console.error('Failed to submit report:', data);
        }
      } catch (error) {
        console.error('Error submitting report:', error);
      }
    };

    submitReport();

    // Optionally, reset or clear the report reasons state
    resetBottomSheet(); // Reset everything to the initial state when closing the bottom sheet
  };

  // Function to handle closing the modal
  const handleCloseModal = () => {
    setReportModalVisible(false);
  };

  // Handler for the back button to reset the state
  const handleBackArrow = () => {
    setReportReasons([]);
    setQuestionText('Why are you reporting this?'); // Reset question text when going back
    setIsAboutClicked(false); // Reset "About" state
    handleBack();
  };

  // Handle the "Submit" action for "About" section
  const handleSubmit = () => {
    console.log('About Text Submitted:', aboutText);
    // Close the bottom sheet after submission
    ReportBottomSheetRef.current.close();

    // Call the API to submit the report
    const submitReport = async () => {
      try {
        const response = await fetch(
          `${BASE_URL}/api/v1/user/spam/create-spam`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${accessToken}`, // Access token from Redux or state
            },
            body: JSON.stringify({
              spamUserId: blockedFriendId, // Example spam user ID, update with actual ID if needed
              reason: 'About', // Use cleaned category as reason
              remark: aboutText, // Use the specific report reason (like "Hate Speech") as remark
            }),
          },
        );

        const data = await response.json();

        if (response.ok) {
          console.log('Report submitted successfully:', data);
          // Alert.alert('success', 'Report to User success.');
          setReportModalVisible(true);
        } else {
          console.error('Failed to submit report:', data);
        }
      } catch (error) {
        console.error('Error submitting report:', error);
      }
    };

    submitReport();

    // Reset the bottom sheet state
    resetBottomSheet();
  };

  // Reset the bottom sheet to its initial state
  const resetBottomSheet = () => {
    setReportReasons([]);
    setQuestionText('Why are you reporting this?');
    setIsAboutClicked(false);
    setAboutText('');
  };

  const renderAccptedUserItem = ({item}) => {
    const AllDetailsPass = item;

    const hasValidImage =
      item?.friendList?.profilePic &&
      item?.friendList?.profilePic !== 'null' &&
      item?.friendList?.profilePic.trim() !== '';

    const profilePrivacy =
      item?.privacySettingCustom?.profilePhotoPrivacy === true ||
      item?.privacySettingCustom?.showPhotoToFriendsOnly === true;

    const planName = item?.friendList?.subscriptionDetails?.selectedPlan
      ? item?.friendList?.subscriptionDetails?.selectedPlan
          .charAt(0)
          .toUpperCase() +
        item?.friendList?.subscriptionDetails?.selectedPlan
          .slice(1)
          .toLowerCase()
      : '';

    const {selectedPlan, status} = item?.friendList?.subscriptionDetails || {};

    // Determine if the selected plan is 'gold' (for the crown icon)
    const isGoldPlan = selectedPlan === 'gold';
    const isSilverPlan = selectedPlan === 'silver';
    const isPlatinumPlan = selectedPlan === 'Platinum';

    const subPlan = isGoldPlan || isSilverPlan || isPlatinumPlan;

    let crownTintColor = 'white'; // Default to white
    if (isGoldPlan) {
      crownTintColor = 'orange'; // Gold plan -> orange tint
    } else if (isSilverPlan) {
      crownTintColor = 'silver'; // Silver plan -> silver tint
    } else if (isPlatinumPlan) {
      crownTintColor = 'green'; // Platinum plan -> red tint
    }

    const userAllImage = Array.isArray(item.friendList?.userProfilePic)
      ? item.friendList?.userProfilePic.map(pic => pic.url)
      : [];

    const calculateAge = dob => {
      const birthDate = new Date(dob);
      const difference = Date.now() - birthDate.getTime();
      const ageDate = new Date(difference);
      return Math.abs(ageDate.getUTCFullYear() - 1970);
    };

    const profileImage = item?.friendList?.profilePic;
    const age = calculateAge(item.friendList?.dateOfBirth);
    const height = item.friendList?.height;
    const jobTitle = item.friendList?.userProfessional?.jobTitle;
    const uniqueId = item?.friendList?.userUniqueId;
    const blockedFriendIds = item?.friendList?._id;

    const name = item?.friendList?.name
      ? item?.friendList?.name.charAt(0).toUpperCase() +
        item?.friendList?.name.slice(1).toLowerCase()
      : '';

    const firstName = item?.friendList?.firstName
      ? item?.friendList?.firstName.charAt(0).toUpperCase() +
        item?.friendList?.firstName.slice(1).toLowerCase()
      : '';

    const lastName = item?.friendList?.lastName
      ? item?.friendList?.lastName.charAt(0).toUpperCase() +
        item?.friendList?.lastName.slice(1).toLowerCase()
      : '';

    const currentCity = item.friendList?.address?.currentCity
      ? item.friendList?.address?.currentCity.charAt(0).toUpperCase() +
        item.friendList?.address?.currentCity.slice(1).toLowerCase()
      : '';

    const currentCountry = item.friendList?.address?.currentCountry
      ? item.friendList?.address?.currentCountry.charAt(0).toUpperCase() +
        item.friendList?.address?.currentCountry.slice(1).toLowerCase()
      : '';

    // const imageCount = Array.isArray(item.friendList?.userProfilePic)
    //   ? item.friendList?.userProfilePic.length
    //   : 0;

    const imageList = Array.isArray(item.friendList?.userProfilePic)
      ? item.friendList?.userProfilePic.filter(img => !img.isDeleted)
      : [];

    const uniqueUrls = new Set(imageList.map(img => img.url));
    const imageCount = uniqueUrls.size;

    // console.log(
    //   ' === item.friendList?.userProfilePic ===> ',
    //   item.friendList?.userProfilePic,
    // );
    // console.log(' === imageCount ===> ', imageCount);

    const userAllImageShare = () => {
      const allImages = {
        userAllImage,
      };
      navigation.navigate('UserUploadImageFullScreen', {allImages});
    };

    const onThreeDotPress = () => {
      setSelectedFirstName(firstName || name);
      setSelectedUniqueId(uniqueId);
      setBlockedFriendId(blockedFriendIds);
      setAllDataShare(AllDetailsPass);
      setSelectedUser(item?.friendList || item);

      sheetRef.current.open();
    };

    const handlePress = items => {
      // console.log(' === handlePress ===> ', item);

      const matchesUserData = {
        firstName: items?.friendList?.name,
        id: items?.friendList?._id,
        userData: item,
      };
      // console.log(' === items____ ===> ', matchesUserData);
      // navigation.navigate('NewUserDetailsScreen', {matchesUserData});
      navigation.navigate('UserProfileDetailsScreen', {matchesUserData});
    };

    const starIconSource = item?.friendList?.userShortListDetails?.id
      ? icons.black_check_icon
      : icons.black_start_icon;

    return (
      <View style={style.renderContainer}>
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => {
            /* navigation.navigate('UserDetailsScreen'); */
          }}>
          <View>
            {/*<Image*/}
            {/*  source={*/}
            {/*    profileImage ? {uri: profileImage} : images.empty_male_Image*/}
            {/*  }*/}
            {/*  style={style.userImageStyle}*/}
            {/*  resizeMode={'cover'}*/}
            {/*/>*/}

            {hasValidImage ? (
              <>
                <Image
                  source={{uri: item?.friendList?.profilePic}}
                  style={style.userImageStyle}
                />
                {profilePrivacy && (
                  <Image
                    source={icons.logLogo} // make sure you have a `lock` icon inside `icons`
                    style={style.logoImg}
                  />
                )}
              </>
            ) : (
              <>
                <ProfileAvatar
                  firstName={
                    item?.friendList?.firstName || item?.friendList?.name
                  }
                  lastName={item?.friendList?.lastName}
                  textStyle={style.userImageStyle}
                  profileTexts={style.profileAvatarText}
                />
              </>
            )}

            <LinearGradient
              colors={['transparent', 'rgba(0, 0, 0, 0.9)']}
              style={style.gradient}
            />

            <View style={style.UserDetailsContainer}>
              {item?.friendList?.isUserActive && (
                <View style={style.onlineBodyStyle}>
                  <Text style={style.bodyTextStyle}>Online</Text>
                </View>
              )}

              <TouchableOpacity
                activeOpacity={0.5}
                onPress={() => {
                  handlePress(item);
                }}>
                <View style={style.renderNameContainer}>
                  <Text style={style.userNameTextStyle}>
                    {firstName || name} {lastName}
                  </Text>

                  {subPlan && (
                    <View
                      style={[
                        style.subPlanCon,
                        {backgroundColor: crownTintColor},
                      ]}>
                      <Image source={icons.crownIcon} style={style.crownImg} />
                      <Text style={style.planNameText}>{planName}</Text>
                    </View>
                  )}
                </View>

                <View
                  style={[
                    style.userDetailsDescriptionContainer,
                    {marginTop: 3},
                  ]}>
                  <Text style={style.userDetailsTextStyle}>{age} yrs,</Text>
                  <Text style={style.userDetailsTextStyle}>{height}</Text>

                  <View style={style.verticalLineStyle} />

                  <Text style={style.userDetailsTextStyle}>
                    {jobTitle || 'N/A'}
                  </Text>
                </View>

                <View style={style.userDetailsDescriptionContainer}>
                  <Text style={style.userDetailsTextStyle}>
                    {currentCity},{' '}
                  </Text>

                  <Text style={style.userDetailsTextStyle}>
                    {currentCountry}
                  </Text>
                </View>
              </TouchableOpacity>

              <View style={style.userDataBottomContainer}>
                <Image
                  source={images.gradient_button_background_img}
                  style={style.gradientButtonImage}
                />
                <TouchableOpacity
                  activeOpacity={0.5}
                  onPress={() => {
                    openModal(item);
                  }}
                  style={style.gradientButtonImageContainer}
                  disabled={percentageLoader !== null}>
                  {percentageLoader === item._id ? (
                    <ActivityIndicator
                      size="small"
                      color="#FFFFFF"
                      style={{
                        marginLeft: hp(35),
                      }}
                    />
                  ) : (
                    <>
                      <Image
                        source={icons.couple_icon}
                        style={style.coupleIcon}
                      />
                      <Text style={style.gradientImageTextContainer}>
                        {item.friendList?.matchPercentage || 0}% Match
                      </Text>
                    </>
                  )}
                </TouchableOpacity>

                <View style={style.bottomSecondDataContainer}>
                  <TouchableOpacity
                    style={style.cameraButtonContainer}
                    activeOpacity={0.5}
                    onPress={userAllImageShare}>
                    <Image
                      source={icons.new_camera_icon}
                      style={style.cameraIcon}
                    />

                    <Text style={{color: colors.white}}>{imageCount}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => {
                      if (item?.friendList?.userShortListDetails?.id) {
                        removeFromShortlist(
                          item?.friendList?.userShortListDetails?.id,
                        );
                      } else {
                        addToShortlist(item?.friendList?._id);
                      }
                    }}
                    activeOpacity={0.5}
                    style={style.starIconContainer}>
                    <Image source={starIconSource} style={style.starIcon} />
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={onThreeDotPress}
                    style={style.threeDotContainer}>
                    <Image
                      source={icons.new_three_dot}
                      style={style.threeDotImage}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  if (loading && page === 1) {
    return (
      <View style={style.loadingContainer}>
        <View style={style.shimmerLoaderContainer}>
          <ShimmerPlaceholder style={style.shimmerFirstContainer} />
          <View style={style.shimmerFirstContainerBody}>
            <ShimmerPlaceholder style={style.shimmerSecondContainer} />

            <View style={style.shimmerThirdBody}>
              <ShimmerPlaceholder style={style.shimmerThird} />
            </View>

            <View style={style.shimmerFourthContainer}>
              <ShimmerPlaceholder style={style.shimmerFourth} />
              <ShimmerPlaceholder style={style.shimmerFourth} />
            </View>
          </View>
        </View>
      </View>
    );
  }

  const toastConfigs = {
    AddShortlisted: ({text1}) => (
      <View style={style.ToastMessageBodyContainer}>
        <Text style={style.ToastMessageBodyContainerText}>{text1}</Text>
      </View>
    ),
    RemoveShortlisted: ({text1}) => (
      <View style={style.ToastMessageBodyContainer}>
        <Text style={style.ToastMessageBodyContainerText}>{text1}</Text>
      </View>
    ),

    Copied: ({text1}) => (
      <View style={style.ToastMessageBodyContainer}>
        <Text style={style.ToastMessageBodyContainerText}>{text1}</Text>
      </View>
    ),
  };

  const defaultPartnerPreferences = [
    {
      id: 1,
      icon: icons.matches_warning_Icon,
      iconColor: '#EA580C',
      iconBackground: '#FFF7ED',
      label: 'Religion',
      value: 'Hindu',
      isMatched: true,
    },
    {
      id: 2,
      icon: icons.up_Down_Arrow_Icon,
      iconColor: '#6366F1',
      iconBackground: '#EEF2FF',
      label: 'Height Range',
      value: '4.5 to 5.3 ft',
      isMatched: true,
    },
    {
      id: 3,
      icon: icons.match_Calender_Icon,
      iconColor: '#3B82F6',
      iconBackground: '#EFF6FF',
      label: 'Age Preference',
      value: '27 – 34 Years',
      isMatched: true,
    },
    {
      id: 4,
      icon: icons.matches_Payment_Icon,
      iconColor: '#14B8A6',
      iconBackground: '#F1EFFF',
      label: 'Income',
      value: '10 - 20 Lacs',
      isMatched: true,
    },
    {
      id: 5,
      icon: icons.match_Weight_Icon,
      iconColor: '#14B8A6',
      iconBackground: '#F0FDFA',
      label: 'Weight',
      value: '52 to 68 kg',
      isMatched: true,
    },
    {
      id: 6,
      icon: icons.match_Caste_Icon,
      iconColor: '#FAF5FF',
      iconBackground: '#FAF5FF',
      label: 'Caste',
      value: 'Patel',
      isMatched: true,
    },
    {
      id: 7,
      icon: icons.match_Location_Icon,
      iconColor: '#F43F5E',
      iconBackground: '#FFF1F2',
      label: 'Preferred City',
      value: 'Delhi, Mumbai, New York',
      isMatched: true,
    },
    {
      id: 8,
      icon: icons.match_Preferred_Icon,
      iconColor: '#06B6D4',
      iconBackground: '#ECFEFF',
      label: 'Preferred States',
      value: 'Gujarat, Rajasthan, Goa',
      isMatched: true,
    },
    {
      id: 9,
      icon: icons.matches_Interests_Icon,
      iconColor: '#06B6D4',
      iconBackground: '#F5FFEC',
      label: 'Preferred Interests',
      value: 'Reading, Cricket, Walking',
      isMatched: true,
    },
    {
      id: 10,
      icon: icons.matches_Diet_Icon,
      iconColor: '#06B6D4',
      iconBackground: '#ECEFFF',
      label: 'Diet',
      value: 'Vegetarian, Jain',
      isMatched: true,
    },
  ];

  const getFieldConfig = fieldName => {
    const name = (fieldName || '').toLowerCase();
    if (name.includes('relig')) {
      return {
        icon: icons.matches_warning_Icon,
        iconColor: '#EA580C',
        iconBackground: '#FFF7ED',
        label: 'Religion',
      };
    }
    if (name.includes('height')) {
      return {
        icon: icons.up_Down_Arrow_Icon,
        iconColor: '#6366F1',
        iconBackground: '#EEF2FF',
        label: 'Height Range',
      };
    }
    if (name.includes('age')) {
      return {
        icon: icons.match_Calender_Icon,
        iconColor: '#3B82F6',
        iconBackground: '#EFF6FF',
        label: 'Age Preference',
      };
    }
    if (name.includes('income')) {
      return {
        icon: icons.matches_Payment_Icon,
        iconColor: '#14B8A6',
        iconBackground: '#F1EFFF',
        label: 'Income',
      };
    }
    if (name.includes('weight')) {
      return {
        icon: icons.match_Weight_Icon,
        iconColor: '#14B8A6',
        iconBackground: '#F0FDFA',
        label: 'Weight',
      };
    }
    if (name.includes('cast')) {
      return {
        icon: icons.match_Caste_Icon,
        iconColor: '#FAF5FF',
        iconBackground: '#FAF5FF',
        label: 'Caste',
      };
    }
    if (name.includes('city')) {
      return {
        icon: icons.match_Location_Icon,
        iconColor: '#F43F5E',
        iconBackground: '#FFF1F2',
        label: 'Preferred City',
      };
    }
    if (name.includes('state')) {
      return {
        icon: icons.match_Preferred_Icon,
        iconColor: '#06B6D4',
        iconBackground: '#ECFEFF',
        label: 'Preferred States',
      };
    }
    if (name.includes('interest') || name.includes('hobb')) {
      return {
        icon: icons.matches_Interests_Icon,
        iconColor: '#06B6D4',
        iconBackground: '#F5FFEC',
        label: 'Preferred Interests',
      };
    }
    if (name.includes('diet')) {
      return {
        icon: icons.matches_Diet_Icon,
        iconColor: '#06B6D4',
        iconBackground: '#ECEFFF',
        label: 'Diet',
      };
    }
    if (name.includes('country')) {
      return {
        icon: icons.match_Location_Icon,
        iconColor: '#F43F5E',
        iconBackground: '#FFF1F2',
        label: 'Preferred Country',
      };
    }
    return {
      icon: icons.matches_warning_Icon,
      iconColor: '#6366F1',
      iconBackground: '#EEF2FF',
      label: capitalizeFirstLetter(fieldName),
    };
  };

  const formatExpectedValue = (field, expected) => {
    if (!expected) return 'N/A';
    if (typeof expected === 'object' && !Array.isArray(expected)) {
      if (expected.min !== undefined && expected.max !== undefined) {
        const fieldLower = (field || '').toLowerCase();
        if (fieldLower.includes('age')) {
          return `${expected.min} – ${expected.max} Years`;
        }
        if (fieldLower.includes('height')) {
          return `${expected.min} to ${expected.max} ft`;
        }
        if (fieldLower.includes('income')) {
          return `${expected.min} - ${expected.max} Lacs`;
        }
        if (fieldLower.includes('weight')) {
          return `${expected.min} to ${expected.max} kg`;
        }
        return `${expected.min} to ${expected.max}`;
      }
      if (expected.min !== undefined) return `${expected.min}+`;
      if (expected.max !== undefined) return `Up to ${expected.max}`;
    }
    if (Array.isArray(expected)) {
      return expected.map(capitalizeFirstLetter).filter(Boolean).join(', ');
    }
    if (typeof expected === 'string') {
      if (expected.includes(',')) {
        return expected
          .split(',')
          .map(s => capitalizeFirstLetter(s.trim()))
          .filter(Boolean)
          .join(', ');
      }
      return capitalizeFirstLetter(expected);
    }
    return capitalizeFirstLetter(String(expected));
  };

  const displayPreferences =
    percentageMatchData?.matchedFields && percentageMatchData.matchedFields.length > 0
      ? percentageMatchData.matchedFields
          .filter(item => {
            const field = (item?.field || '').toLowerCase();
            return !field.includes('country');
          })
          .map((item, idx) => {
            const config = getFieldConfig(item.field);
            return {
              id: idx + 1,
              icon: config.icon,
              iconColor: config.iconColor,
              iconBackground: config.iconBackground,
              label: config.label,
              value: formatExpectedValue(item.field, item.expected),
              isMatched: item.isMatched !== false,
            };
          })
      : defaultPartnerPreferences.filter(
          item => !(item?.label || '').toLowerCase().includes('country'),
        );

  const matchedCount = displayPreferences.filter(item => item.isMatched).length;
  const totalCount = displayPreferences.length;
  const matchedCountText = `${matchedCount} of ${totalCount} Matched`;

  const modalFirstUserImage =
    user?.user?.profilePic ||
    user?.user?.profile_picture ||
    '';

  const modalSecondUserImage =
    percentageMatchData?.profilePic ||
    selectedUser?.friendList?.profilePic ||
    selectedUser?.profilePic ||
    '';

  const hasValidFirstImage = Boolean(
    modalFirstUserImage &&
      typeof modalFirstUserImage === 'string' &&
      modalFirstUserImage.trim() !== '' &&
      modalFirstUserImage !== 'null' &&
      modalFirstUserImage.startsWith('http'),
  );

  const hasValidSecondImage = Boolean(
    modalSecondUserImage &&
      typeof modalSecondUserImage === 'string' &&
      modalSecondUserImage.trim() !== '' &&
      modalSecondUserImage !== 'null' &&
      modalSecondUserImage.startsWith('http'),
  );

  const modalPartnerName = capitalizeFirstLetter(
    percentageMatchData?.firstName ||
      percentageMatchData?.name ||
      selectedUser?.friendList?.firstName ||
      selectedUser?.friendList?.name ||
      selectedUser?.firstName ||
      selectedUser?.name ||
      'Partner',
  );

  const modalCompatibility =
    percentageMatchData?.matchPercentage ??
    selectedUser?.matchPercentage ??
    85;

  const isMatchVerified =
    percentageMatchData?.isVerified ??
    selectedUser?.friendList?.isVerified ??
    selectedUser?.isVerified ??
    true;

  const matchLookingFor =
    percentageMatchData?.lookingFor ||
    selectedUser?.friendList?.lookingFor ||
    selectedUser?.lookingFor ||
    'Actively looking';

  const isShortlistedInModal = Boolean(
    selectedUser?.friendList?.userShortListDetails?.id ||
    selectedUser?.userShortListDetails?.id ||
    percentageMatchData?.userShortListDetails?.id,
  );

  const handleShortlistFromModal = () => {
    const currentShortlistId =
      selectedUser?.friendList?.userShortListDetails?.id ||
      selectedUser?.userShortListDetails?.id ||
      percentageMatchData?.userShortListDetails?.id;
    const targetUserId =
      selectedUser?.friendList?._id ||
      selectedUser?._id ||
      percentageMatchData?._id;

    if (currentShortlistId) {
      removeFromShortlist(currentShortlistId);
    } else if (targetUserId) {
      addToShortlist(targetUserId);
    }
  };

  const handleSendRequestModal = async () => {
    const friendId =
      selectedUser?.friendList?._id ||
      selectedUser?._id ||
      percentageMatchData?._id;
    if (!friendId) {
      Alert.alert('Error', 'User ID not found');
      return;
    }
    try {
      const response = await fetch(
        `${BASE_URL}/api/v1/user/friend/create-friend`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ friend: friendId }),
        },
      );
      const resData = await response.json();
      if (response.ok) {
        Toast.show({
          type: 'success',
          text1: 'Request Sent Successfully',
        });
      } else {
        Toast.show({
          type: 'error',
          text1: resData?.message || 'Failed to send request',
        });
      }
    } catch (err) {
      console.error('Error sending request:', err);
    }
  };

  return (
    <View style={style.container}>
      <View style={style.toastMessageDisplayContainer}>
        <Toast config={toastConfigs} />
      </View>

      <FlatList
        data={data}
        renderItem={renderAccptedUserItem}
        keyExtractor={item => item._id || item.id || item.name}
        onEndReached={loadMoreData}
        onEndReachedThreshold={0.5}
        showsVerticalScrollIndicator={false}
        // ListFooterComponent={isFetchingMore ? <ActivityIndicator /> : null}
        ListFooterComponent={
          isFetchingMore ? (
            <View style={{alignItems: 'center'}}>
              {/*<Text style={{color: 'black'}}>Loading Data..</Text>*/}
              <ActivityIndicator size="large" color="blue" />
            </View>
          ) : null
        }
        ListEmptyComponent={
          !loading && !isFetchingMore ? (
            <View style={style.emptyListContainer}>
              {/*<View style={style.emptyListBody}>*/}
              {/*  <View*/}
              {/*      style={{*/}
              {/*        width: hp(82),*/}
              {/*        height: hp(82),*/}
              {/*        borderRadius: hp(50),*/}
              {/*        backgroundColor: '#F8F6FF',*/}
              {/*        alignItems: 'center',*/}
              {/*        justifyContent: 'center',*/}
              {/*      }}>*/}
              {/*  <Image source={icons.people_Icon} style={style.noImage} />*/}
              {/*  <Text style={style.noImageText}>No Profiles Found</Text>*/}
              {/*</View>*/}
              <View
                style={{
                  alignItems: 'center',
                  marginTop: hp(200),
                }}>
                <View
                  style={{
                    width: hp(82),
                    height: hp(82),
                    borderRadius: hp(50),
                    backgroundColor: '#F8F6FF',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  <Image
                    source={icons.people_Icon}
                    style={{
                      width: hp(38),
                      height: hp(32),
                      resizeMode: 'contain',
                    }}
                  />
                </View>
                <Text
                  style={{
                    fontSize: fontSize(16),
                    fontFamily: fontFamily.poppins400,
                    color: '#959090',
                    marginTop: hp(21),
                  }}>
                  No Profiles Found
                </Text>
              </View>
            </View>
          ) : null
        }
        contentContainerStyle={style.listContainer} // Added this line
      />

      {/*//THREE DOT BOTTOM SHEET OPEN*/}
      <RBSheet
        ref={sheetRef}
        height={hp(430)} // Height of the bottom sheet
        // openDuration={250} // Duration of the opening animation
        closeOnDragDown={true} // Allow closing the sheet by dragging it down
        customStyles={{
          container: {
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
          },
        }}>
        {/* Content inside the bottom sheet */}
        <View style={{flex: 1}}>
          <View style={style.threeDotBottomSheetContainer}>
            <TouchableOpacity
              onPress={handleShare}
              style={style.threeDotBottomSheetBody}>
              <Image
                source={icons.share_icon}
                style={style.threeDotBottomSheetIcon}
              />
              <Text style={style.threeDotBottomSheetTittleText}>
                Share Profile
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                onCopyIdPress(selectedUniqueId);
              }}
              style={style.threeDotBottomSheetContainers}>
              <Image
                source={icons.copy_id_card_icon}
                style={style.threeDotBottomSheetIcon}
              />
              <Text style={[style.threeDotBottomSheetTittleText]}>
                Copy ID :{' '}
                <Text style={{textTransform: 'uppercase'}}>
                  {selectedUniqueId}
                </Text>
              </Text>
            </TouchableOpacity>

            <View
              style={{
                width: '100%',
                height: 1,
                backgroundColor: '#EBEBEB',
                marginTop: hp(22),
              }}
            />

            <TouchableOpacity
              onPress={openBottomSheet}
              style={style.threeDotBottomSheetContainers}>
              <Image
                source={icons.new_report_icon}
                style={[style.threeDotBottomSheetIcon, {top: -8}]}
              />
              <View>
                <Text style={style.threeDotBottomSheetTittleText}>Report</Text>

                <Text
                  style={{
                    fontSize: fontSize(12),
                    lineHeight: hp(16),
                    fontFamily: fontFamily.poppins400,
                    color: '#7B7B7B',
                  }}>
                  Your report will be anonymous.
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                handleBlockProfilePress(blockedFriendId);
              }}
              style={style.threeDotBottomSheetContainers}>
              <Image
                source={icons.block_icon}
                style={[style.threeDotBottomSheetIcon, {top: -8}]}
              />

              <View>
                <Text style={style.threeDotBottomSheetTittleText}>
                  Block {selectedFirstName}
                </Text>

                <Text
                  style={{
                    fontSize: fontSize(12),
                    lineHeight: hp(16),
                    fontFamily: fontFamily.poppins400,
                    color: '#7B7B7B',
                  }}>
                  You can't contact this user again.
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                handleUnFriendPress(allDataShare);
              }}
              style={style.threeDotBottomSheetContainers}>
              <Image
                source={icons.unFriend_icon}
                style={[style.threeDotBottomSheetIcon, {top: -8}]}
              />

              <View>
                <Text style={style.threeDotBottomSheetTittleText}>
                  Unfriend
                </Text>
                <Text
                  style={{
                    fontSize: fontSize(12),
                    lineHeight: hp(16),
                    fontFamily: fontFamily.poppins400,
                    color: '#7B7B7B',
                  }}>
                  This user will be permanently deleted.
                </Text>
              </View>
            </TouchableOpacity>

            <View
              style={{
                width: '100%',
                height: 1,
                backgroundColor: '#EBEBEB',
                marginTop: hp(22),
              }}
            />

            <TouchableOpacity
              onPress={() => {
                onSendMessagePress(allDataShare);
              }}
              style={style.threeDotBottomSheetContainers}>
              <Image
                source={icons.send_message_icon}
                style={[style.threeDotBottomSheetIcon, {top: -8}]}
              />

              <View>
                <Text style={style.threeDotBottomSheetTittleText}>
                  Send Message
                </Text>

                <Text
                  style={{
                    fontSize: fontSize(12),
                    lineHeight: hp(16),
                    fontFamily: fontFamily.poppins400,
                    color: '#7B7B7B',
                  }}>
                  Send a direct message.
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </RBSheet>

      {/*//BLOCK MODAL */}
      <Modal
        visible={isBlockModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsBlockModalVisible(false)}>
        <View style={style.blockModalContainer}>
          <View style={style.blockModalContainerBody}>
            <Text style={style.blockModalTittleText}>
              Are you sure you want to
            </Text>
            <Text style={style.blockModalSubTittleText}>Block This User ?</Text>

            <View style={style.blockModalButtonContainer}>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleConfirmBlock}>
                <LinearGradient
                  colors={['#7045EB', '#4819CB']}
                  start={{x: 0, y: 0}}
                  end={{x: 1, y: 1}}
                  style={style.blockModalYesButtonBody}>
                  <Text style={style.blockModalYesText}>Yes</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => {
                  setIsBlockModalVisible(false);
                }}>
                <LinearGradient
                  colors={['#0D4EB3', '#9413D0']}
                  style={style.blockModalNoButtonContainer}>
                  <View style={style.blockModalNoButtonBody}>
                    <Text style={style.blockModalNoButtonText}>No</Text>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/*// REPORT BOTTOM SHEET*/}
      <RBSheet
        ref={ReportBottomSheetRef} // Attach the ref to control its visibility
        closeOnPressMask={true} // Allows closing the bottom sheet by clicking outside of it
        height={hp(500)} // Set the height of the bottom sheet
        customStyles={{
          container: {
            backgroundColor: 'white', // Background color of the bottom sheet
            borderTopLeftRadius: 20, // Optional: Rounded top corners
            borderTopRightRadius: 20, // Optional: Rounded top corners
          },
        }}>
        {/* Content inside the bottom sheet */}
        <View style={{flex: 1}}>
          <View style={style.reportBottomSheetContainer}>
            {(reportReasons.length > 0 || isAboutClicked) && (
              <TouchableOpacity
                onPress={handleBackArrow}
                style={style.ReportBottomSheetBackButtonContainer}>
                <Image
                  source={icons.back_arrow_icon}
                  style={style.RBSBackArrowIcon}
                />
              </TouchableOpacity>
            )}

            <Text style={style.BRSTittleText}>Report</Text>
          </View>

          <View style={style.RBSUnderLine} />

          <Text style={style.RBSQuestionText}>{questionText}</Text>

          {reportReasons.length < 1 && !isAboutClicked && (
            <View style={style.RBSSubTittleTextContainer}>
              <Text style={style.RBSSubTittleText}>
                Your identity will remain anonymous to the
              </Text>
              <Text style={style.RBSSubTittleSubText}>reported user.</Text>
            </View>
          )}

          {/* Show the list of reasons if there are any */}
          {isAboutClicked ? (
            // If "About" is clicked, show the TextInput and Submit button
            <View style={style.RBSTextInputContainer}>
              <TextInput
                style={style.RBSTextInputBody}
                placeholder="Please provide details..."
                value={aboutText}
                onChangeText={setAboutText}
                multiline={true} // Enable multiline
              />

              <TouchableOpacity
                activeOpacity={0.7}
                style={{marginTop: hp(9)}}
                onPress={handleSubmit}>
                <LinearGradient
                  colors={['#0D4EB3', '#9413D0']}
                  start={{x: 0, y: 0}}
                  end={{x: 1, y: 1.5}}
                  style={style.RBSSubmitButtonContainer}>
                  <Text style={style.RBSSubmitButtonText}>Submit Report</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          ) : reportReasons.length > 0 ? (
            reportReasons.map((reason, index) => (
              <TouchableOpacity
                key={index}
                // style={styles.reportReasonTouchable}
                onPress={() => handleReportReasonClick(reason, questionText)} // Close the bottom sheet when clicked
              >
                <Text style={style.RBSReasonText}>{reason}</Text>
              </TouchableOpacity>
            ))
          ) : (
            <View style={style.RBSSpamTextContainer}>
              <TouchableOpacity onPress={handleInappropriateContent}>
                <Text style={style.RBSSpamText}>Inappropriate content</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={style.RBSSpamTextBody}
                onPress={handleHarassmentOrBullying}>
                <Text style={style.RBSSpamText}>Harassment or bullying.</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={style.RBSSpamTextBody}
                onPress={handleFakeMisleadingProfile}>
                <Text style={style.RBSSpamText}>
                  Fake or misleading profile.
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={style.RBSSpamTextBody}
                onPress={handleSpamPromotionalContent}>
                <Text style={style.RBSSpamText}>
                  Spam or promotional content.
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={style.RBSSpamTextBody}
                onPress={handleScamsFraudulentActivity}>
                <Text style={style.RBSSpamText}>
                  Scams or fraudulent activity.
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={style.RBSSpamTextBody}
                onPress={() => setIsAboutClicked(true)} // Handle About click
              >
                <Text style={style.RBSSpamText}>Others</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </RBSheet>

      {/* Modal for success message */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={isReportModalVisible}
        onRequestClose={handleCloseModal}>
        <View style={style.RBSSubmitModalContainer}>
          <View style={style.RBSSubmitModalBody}>
            <Text style={style.RBSSubmitModalTittle}>
              Thank you for your report.
            </Text>

            <View style={style.RBSSubmitModalSubContainer}>
              <Text style={style.RBSSubmitModalSubTittle}>
                We’ll review it soon to help keep
              </Text>
              <Text style={style.RBSSubmitModalSubTittles}>
                our community safe.
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.7}
              style={style.RBSSubmitModalOkButton}
              onPress={handleCloseModal}>
              <LinearGradient
                colors={['#7045EB', '#4819CB']}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 1.5}}
                style={style.RBSSubmitModalOkButtonBody}>
                <Text style={style.RBSSubmitModalOkButtonText}>Okay</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal for UnFriend confirmation */}
      <Modal
        visible={isUnFriendModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsUnFriendModalVisible(false)}>
        <View style={style.unFriendModalContainer}>
          <View style={style.unFriendModalContainerBody}>
            <View>
              <Text style={style.unFriendModalTittle}>
                Are yor sure want to unfriend?
              </Text>

              <View style={style.unFriendModalButtonContainer}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={handleConfirmUnFriend}>
                  <LinearGradient
                    colors={['#7045EB', '#4819CB']}
                    start={{x: 0, y: 0}}
                    end={{x: 1, y: 1}}
                    style={style.unFriendModalYesButtonBody}>
                    <Text style={style.unFriendModalYesButtonText}>Yes</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={handleCancelUnFriend}>
                  <LinearGradient
                    colors={['#0D4EB3', '#9413D0']}
                    style={style.unFriendModalNoButtonBodyContainer}>
                    <View style={style.unFriendModalNoButtonBody}>
                      <Text style={style.unFriendModalNoButtonText}>No</Text>
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={modalVisible}
        transparent={false}
        animationType="fade"
        onRequestClose={closeModal}>
        <SafeAreaView
          style={{
            flex: 1,
            backgroundColor: "#FFFFFF",
          }}>
          {/* =========================================
              HEADER
          ========================================= */}
          <View
            style={{
              height: hp(52),
              paddingHorizontal: wp(20),
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}>
            {/* LOGO + TITLE */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
              }}>
              <View
                style={{
                  width: hp(8),
                  height: hp(8),
                  borderRadius: hp(10),
                  backgroundColor: "#7045EB",
                }}
              />

              <Text
                style={{
                  marginLeft: wp(8),
                  fontSize: fontSize(12),
                  fontFamily: fontFamily.poppins700,
                  color: "#7045EB",
                }}>
                HAPMEET MATRIMONY
              </Text>
            </View>

            {/* CLOSE BUTTON */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={closeModal}
              style={{
                width: hp(32),
                height: hp(32),
                borderRadius: hp(20),
                backgroundColor: "#E2E8F0CC",
                alignItems: "center",
                justifyContent: "center",
              }}>
              <Image
                source={icons.date_cancel_icon}
                style={{
                  width: hp(10),
                  height: hp(10),
                  resizeMode: "contain",
                  tintColor: "#475569",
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
              paddingBottom: hp(24),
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
                overflow: "hidden",
                position: "relative",
                borderWidth: 1,
                borderColor: "#FFE4E6",
              }}>
              {/* GRADIENT BACKGROUND */}
              <Svg
                width="100%"
                height="100%"
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                }}>
                <Defs>
                  <SvgLinearGradient
                    id="matchGradient"
                    x1="0%"
                    y1="100%"
                    x2="100%"
                    y2="0%">
                    <Stop offset="0%" stopColor="#DDD6FE" stopOpacity="1" />
                    <Stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
                    <Stop offset="100%" stopColor="#FECDD3" stopOpacity="1" />
                  </SvgLinearGradient>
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
                  alignSelf: "center",
                  height: hp(28),
                  paddingHorizontal: wp(20),
                  marginTop: hp(20),
                  borderRadius: hp(20),
                  backgroundColor: "rgba(255,255,255,0.65)",
                  borderWidth: hp(1),
                  borderColor: "#FFB8C6",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                }}>
                <Text
                  style={{
                    fontSize: fontSize(12),
                    fontFamily: fontFamily.poppins700,
                    color: "#F43F5E",
                  }}>
                  ♥
                </Text>

                <Text
                  style={{
                    marginLeft: wp(6),
                    fontSize: fontSize(11),
                    fontFamily: fontFamily.poppins700,
                    color: "#E11D48",
                  }}>
                  High Compatibility Score
                </Text>
              </View>

              {/* =========================================
                  PHOTOS + MATCH SCORE
              ========================================= */}
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  marginTop: hp(15),
                }}>
                {/* TWO PROFILE IMAGES */}
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    position: "relative",
                  }}>
                  {/* FIRST IMAGE */}
                  <View
                    style={{
                      width: hp(64),
                      height: hp(64),
                      borderRadius: hp(29),
                      borderWidth: hp(3),
                      borderColor: "#FFFFFF",
                      overflow: "hidden",
                      backgroundColor: "#EEEEEE",
                      zIndex: 2,
                      elevation: 3,
                    }}>
                    {hasValidFirstImage ? (
                      <Image
                        source={{ uri: modalFirstUserImage }}
                        style={{
                          width: "100%",
                          height: "100%",
                        }}
                        resizeMode="cover"
                      />
                    ) : (
                      <ProfileAvatar
                        firstName={user?.user?.firstName || user?.user?.name}
                        lastName={user?.user?.lastName}
                        textStyle={{
                          width: "100%",
                          height: "100%",
                          borderRadius: hp(29),
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                        profileTexts={{
                          fontSize: fontSize(20),
                          color: "#FFFFFF",
                          marginTop: 0,
                          fontWeight: "bold",
                        }}
                      />
                    )}
                  </View>

                  {/* SECOND IMAGE */}
                  <View
                    style={{
                      width: hp(64),
                      height: hp(64),
                      borderRadius: hp(29),
                      borderWidth: hp(3),
                      borderColor: "#FFFFFF",
                      overflow: "hidden",
                      backgroundColor: "#EEEEEE",
                      marginLeft: wp(-12),
                      zIndex: 1,
                      elevation: 2,
                    }}>
                    {hasValidSecondImage ? (
                      <Image
                        source={{ uri: modalSecondUserImage }}
                        style={{
                          width: "100%",
                          height: "100%",
                        }}
                        resizeMode="cover"
                      />
                    ) : (
                      <ProfileAvatar
                        firstName={
                          percentageMatchData?.firstName ||
                          percentageMatchData?.name ||
                          selectedUser?.friendList?.firstName ||
                          selectedUser?.friendList?.name ||
                          selectedUser?.firstName ||
                          selectedUser?.name
                        }
                        lastName={
                          percentageMatchData?.lastName ||
                          selectedUser?.friendList?.lastName ||
                          selectedUser?.lastName
                        }
                        textStyle={{
                          width: "100%",
                          height: "100%",
                          borderRadius: hp(29),
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                        profileTexts={{
                          fontSize: fontSize(20),
                          color: "#FFFFFF",
                          marginTop: 0,
                          fontWeight: "bold",
                        }}
                      />
                    )}
                  </View>
                </View>

                {/* DIVIDER */}
                <View
                  style={{
                    width: 1,
                    height: hp(50),
                    backgroundColor: "#D6D9E0",
                    marginHorizontal: wp(10),
                  }}
                />

                {/* MATCH CIRCLE */}
                <View
                  style={{
                    width: hp(64),
                    height: hp(64),
                    alignItems: "center",
                    justifyContent: "center",
                  }}>
                  <Svg
                    width={hp(62)}
                    height={hp(62)}
                    style={{
                      position: "absolute",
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
                        (1 - (Number(modalCompatibility) || 0) / 100)
                      }
                      transform={`rotate(-90 ${hp(31)} ${hp(31)})`}
                    />
                  </Svg>

                  <Text
                    style={{
                      fontSize: fontSize(16),
                      fontFamily: fontFamily.poppins700,
                      color: "#111827",
                      lineHeight: hp(18),
                    }}>
                    {modalCompatibility}%
                  </Text>

                  <Text
                    style={{
                      fontSize: fontSize(7),
                      fontFamily: fontFamily.poppins600,
                      color: "#F43F5E",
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
                  textAlign: "center",
                  marginTop: hp(7),
                  fontSize: fontSize(18),
                  fontFamily: fontFamily.poppins700,
                  color: "#111827",
                }}>
                You & {modalPartnerName} Matched
              </Text>

              {/* VERIFIED */}
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  marginTop: hp(1),
                }}>
                {isMatchVerified && (
                  <View
                    style={{
                      width: hp(13),
                      height: hp(13),
                      borderRadius: hp(7),
                      backgroundColor: "#10B981",
                      alignItems: "center",
                      justifyContent: "center",
                      marginRight: wp(5),
                    }}>
                    <Text
                      style={{
                        color: "#FFFFFF",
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
                    color: "#64748B",
                  }}>
                  Verified Profile
                </Text>

                <Text
                  style={{
                    marginHorizontal: wp(5),
                    color: "#94A3B8",
                    fontSize: fontSize(10),
                  }}>
                  •
                </Text>

                <Text
                  style={{
                    fontSize: fontSize(10),
                    fontFamily: fontFamily.poppins400,
                    color: "#64748B",
                  }}>
                  {matchLookingFor}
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
                flexDirection: "row",
                alignItems: "flex-start",
                justifyContent: "space-between",
              }}>
              <View
                style={{
                  flex: 1,
                }}>
                <Text
                  style={{
                    fontSize: fontSize(14),
                    fontFamily: fontFamily.poppins700,
                    color: "#111827",
                  }}>
                  Partner Preference Match
                </Text>

                <Text
                  style={{
                    fontSize: fontSize(11),
                    fontFamily: fontFamily.poppins400,
                    color: "#64748B",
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
                  backgroundColor: "#ECFDF5",
                  borderWidth: hp(1),
                  borderColor: "#A7F3D0",
                  alignItems: "center",
                  justifyContent: "center",
                }}>
                <Text
                  style={{
                    fontSize: fontSize(11),
                    fontFamily: fontFamily.poppins700,
                    color: "#047857",
                  }}>
                  {matchedCountText}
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
              {displayPreferences.map((prefItem, index) => (
                <View
                  key={prefItem.id || index}
                  style={{
                    minHeight: hp(64),
                    marginBottom: hp(10),
                    paddingHorizontal: wp(10),
                    paddingVertical: hp(10),
                    borderRadius: hp(14),
                    backgroundColor: "#FFFFFF",
                    borderWidth: hp(1),
                    borderColor: "#E5E7EB",
                    flexDirection: "row",
                    alignItems: "center",
                    shadowColor: "#000000",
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
                      backgroundColor: prefItem.iconBackground,
                      alignItems: "center",
                      justifyContent: "center",
                      marginRight: wp(10),
                    }}>
                    <Image
                      source={prefItem.icon}
                      style={{
                        width: hp(16),
                        height: hp(16),
                        resizeMode: "contain",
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
                        color: "#94A3B8",
                      }}>
                      {prefItem.label}
                    </Text>

                    <Text
                      numberOfLines={4}
                      style={{
                        fontSize: fontSize(14),
                        fontFamily: fontFamily.poppins700,
                        color: "#0F172A",
                      }}>
                      {prefItem.value}
                    </Text>
                  </View>

                  {/* MATCH BADGE */}
                  <View
                    style={{
                      height: hp(24),
                      paddingHorizontal: wp(12),
                      borderRadius: hp(50),
                      backgroundColor:
                        prefItem.isMatched === false ? "#FEF2F2" : "#ECFDF5",
                      alignItems: "center",
                      justifyContent: "center",
                      flexDirection: "row",
                    }}>
                    <Image
                      source={
                        prefItem.isMatched === false
                          ? icons.circle_cancel_icon
                          : icons.simple_Check_Icon
                      }
                      style={{
                        width: hp(8),
                        height: hp(8),
                        resizeMode: "contain",
                        ...(prefItem.isMatched === false
                          ? { tintColor: "#EF4444" }
                          : {}),
                      }}
                    />

                    <Text
                      style={{
                        marginLeft: wp(5),
                        fontSize: fontSize(12),
                        fontFamily: fontFamily.poppins700,
                        color:
                          prefItem.isMatched === false ? "#DC2626" : "#047857",
                      }}>
                      {prefItem.isMatched === false ? "No Match" : "Match"}
                    </Text>
                  </View>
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
                backgroundColor: "#F2F5F8",
                borderWidth: hp(1),
                borderColor: "#E2E8F0",
                flexDirection: "row",
                alignItems: "center",
                paddingHorizontal: wp(10),
                paddingVertical: hp(8),
              }}>
              {/* ICON */}
              <View
                style={{
                  width: hp(36),
                  height: hp(36),
                  borderRadius: hp(12),
                  backgroundColor: "#9333EA",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: wp(10),
                }}>
                <Image
                  source={icons.starIcon}
                  style={{
                    width: hp(16),
                    height: hp(16),
                    resizeMode: "contain",
                    tintColor: "white",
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
                  color: "#475569",
                }}>
                Match algorithms evaluate horoscope, lifestyle,{`\n`}and
                lifestyle habits alongside partner{`\n`}preferences for lifelong
                compatibility.
              </Text>
            </View>
          </ScrollView>

          </SafeAreaView>
      </Modal>
    </View>
  );
};

export default MatchesInAcceptedScreen;
