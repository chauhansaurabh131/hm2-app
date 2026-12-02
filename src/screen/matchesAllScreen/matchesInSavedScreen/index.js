import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  Text,
  FlatList,
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Share,
  Modal,
  TextInput,
  Clipboard,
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
import {colors} from '../../../utils/colors';
import {useDispatch, useSelector} from 'react-redux';
import {icons, images} from '../../../assets';
import LinearGradient from 'react-native-linear-gradient';
import {fontFamily, fontSize, hp, isIOS, wp} from '../../../utils/helpers';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {createShimmerPlaceholder} from 'react-native-shimmer-placeholder';
import Toast from 'react-native-toast-message';
import RBSheet from 'react-native-raw-bottom-sheet';
import {accepted_Decline_Request} from '../../../actions/homeActions';
import style from '../../matchesScreen/style';
import ProfileAvatar from '../../../components/letterProfileComponent';
import {BASE_URL} from '../../../utils/constants';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

const MatchesInSavedScreen = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [hasMoreData, setHasMoreData] = useState(true);
  const [selectedFirstName, setSelectedFirstName] = useState('');
  const [selectedUniqueId, setSelectedUniqueId] = useState('');
  const [selectUserFriendId, setSelectUserFriendId] = useState('');
  const [selectUserUnfriendId, setSelectUserUnfriendId] = useState('');
  const [allDataShare, setAllDataShare] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [blockedFriendId, setBlockedFriendId] = useState('');
  const [isBlockModalVisible, setIsBlockModalVisible] = useState(false);
  const [isUnFriendModalVisible, setIsUnFriendModalVisible] = useState(false);
  const [reportReasons, setReportReasons] = useState([]);
  const [questionText, setQuestionText] = useState(
    'Why are you reporting this?',
  );
  const [isAboutClicked, setIsAboutClicked] = useState(false);
  const [aboutText, setAboutText] = useState('');
  const [isReportModalVisible, setReportModalVisible] = useState(false);
  const [percentageMatchData, setPercentageMatchData] = useState([]);
  const [percentageLoader, setPercentageLoader] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [step, setStep] = useState(1);

  const navigation = useNavigation();
  const dispatch = useDispatch();
  const {user} = useSelector(state => state.auth);
  const accessToken = user?.tokens?.access?.token;
  const userId = user?.user?.id;
  const unFriendBottomSheet = useRef(null);
  const friendBottomSheet = useRef(null);
  const ReportBottomSheetRef = useRef();

  // console.log(' === userId ===> ', user?.user);

  // const status = userDetails?.friendsDetails?.status;
  //
  // // console.log(' === onThreeDotPress__ ===> ', status);
  //
  // if (status === 'accepted') {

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
    console.log(' === var ===> ', item?.friendList?._id);

    try {
      setSelectedItem(item);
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

  // Function to open the bottom sheet
  const openBottomSheet = () => {
    unFriendBottomSheet.current.close();
    friendBottomSheet.current.close();

    if (Platform.OS === 'ios') {
      setTimeout(() => {
        ReportBottomSheetRef.current.open();
      }, 200);
    } else {
      ReportBottomSheetRef.current.open();
    }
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

  const fetchData = async (pageNumber = 1) => {
    if (!hasMoreData) {
      return;
    }

    try {
      const response = await fetch(
        `${BASE_URL}/api/v1/user/shortlist/get-short-list-mobile/${userId}?page=${pageNumber}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      const json = await response.json();
      console.log('API response:', json);

      const newData = json?.data?.[0]?.paginatedResults || [];
      if (newData.length === 0) {
        setHasMoreData(false);
      } else {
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

  // useEffect(() => {
  //   fetchData();
  // }, []);

  useFocusEffect(
    useCallback(() => {
      setData([]);
      setLoading(true);
      setPage(1); // Reset page to 1
      setHasMoreData(true); // Reset to ensure fetching more data on next load
      fetchData(1); // Fetch the first page of data
    }, []),
  );

  const loadMoreData = () => {
    if (!isFetchingMore && hasMoreData) {
      setIsFetchingMore(true);
      const nextPage = page + 1;
      setPage(nextPage);
      fetchData(nextPage);
    }
  };

  const handleShortListPress = async item => {
    const deleteShortListId = item?._id;

    if (!deleteShortListId) {
      Alert.alert('Error', 'Shortlist ID is missing.');
      return;
    }

    try {
      const response = await fetch(
        `${BASE_URL}/api/v1/user/shortlist/delete-short-list/${deleteShortListId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      if (response.status === 200) {
        // Alert.alert('Success', 'Item successfully removed from the shortlist.');
        RemoveShortlisted();

        // Remove the deleted item from the list
        setData(prevData =>
          prevData.filter(dataItem => dataItem._id !== deleteShortListId),
        );
      } else {
        const errorResponse = await response.json();
        console.error('Delete failed:', errorResponse);
        Alert.alert('Error', 'Failed to delete shortlist item.');
      }
    } catch (error) {
      console.error('Error during API call:', error);
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }
  };

  // UN-FRIEND BOTTOM SHEET SHARE FUNCTION
  const handleShare = async userItem => {
    unFriendBottomSheet.current?.close();
    friendBottomSheet.current?.close();

    const friendObj =
      userItem || selectedUser || allDataShare?.friendList || allDataShare || {};
    const profileId = friendObj?._id || selectUserFriendId || blockedFriendId;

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

  const onUnfriendBottomSheetBlockPress = blockedFriendIds => {
    unFriendBottomSheet.current.close();
    friendBottomSheet.current.close();

    if (Platform.OS === 'ios') {
      setTimeout(() => {
        setIsBlockModalVisible(true);
      }, 200);
    } else {
      setIsBlockModalVisible(true);
    }
  };

  const handleConfirmBlock = async () => {
    try {
      const response = await fetch(
        `${BASE_URL}/api/v1/user/friend/block-user`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            friend: blockedFriendId,
            user: userId,
          }),
        },
      );

      if (response.status === 200) {
        setIsBlockModalVisible(false);
        setData(prevData =>
          prevData.filter(
            dataItem => dataItem.friendList[0]?._id !== blockedFriendId,
          ),
        );
      } else {
        const errorResponse = await response.json();
        console.error('Block failed:', errorResponse);
        Alert.alert('Error', 'Failed to block the user.');
      }
    } catch (error) {
      console.error('Error during API call:', error);
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }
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

  const onCopyIdPress = async selectedUniqueId => {
    console.log(' === selectedUniqueId ===> ', selectedUniqueId);
    await Clipboard.setString(selectedUniqueId);
    unFriendBottomSheet.current.close();
    friendBottomSheet.current.close();
    CopyId();
  };

  const onSendMessagePress = userData => {
    friendBottomSheet.current.close();
    console.log(' === onSendMessagePress ===> ', userData);
    navigation.navigate('ChatUserScreen', {
      userData,
    });
  };

  const handleUnFriendProfilePress = () => {
    friendBottomSheet.current.close();
    setIsUnFriendModalVisible(true);
  };

  const handleConfirmUnFriend = async () => {
    console.log(
      ' === handleConfirmUnFriend ===> ',
      selectUserFriendId,
      selectUserUnfriendId,
    );
    // setIsUnFriendModalVisible(false);
    // dispatch(
    //   accepted_Decline_Request(
    //     {
    //       user: unFriendUserId,
    //       request: unFriendReqId,
    //       status: 'removed',
    //     },
    //     () => {
    //       navigation.navigate('HomeTabs');
    //       setIsUnFriendModalVisible(false);
    //     },
    //   ),
    // );

    try {
      const response = await fetch(
        `${BASE_URL}/api/v1/user/friend/respond-friend-req`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            user: selectUserFriendId,
            request: selectUserUnfriendId,
            status: 'removed', // Status for unfriending
          }),
        },
      );

      if (response.status === 200) {
        // Alert.alert('Success', 'User successfully unfriended.');

        // Update the specific user's status to "removed"
        setData(prevData =>
          prevData.map(dataItem =>
            dataItem.friendsDetails?._id === selectUserUnfriendId
              ? {
                  ...dataItem,
                  friendsDetails: {
                    ...dataItem.friendsDetails,
                    status: 'removed',
                  },
                }
              : dataItem,
          ),
        );

        setIsUnFriendModalVisible(false);
      } else {
        const errorResponse = await response.json();
        console.error('Unfriend failed:', errorResponse);
        Alert.alert('Error', 'Failed to unfriend the user.');
      }
    } catch (error) {
      console.error('Error during API call:', error);
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }
  };

  const handleCancelUnFriend = () => {
    setIsUnFriendModalVisible(false);
  };

  const handlePress = items => {
    const matchesUserData = {
      firstName: items?.friendList?.name,
      id: items?.friendList?._id,
      userData: items,
    };
    // console.log(' === var ===> ', matchesUserData);
    // navigation.navigate('NewUserDetailsScreen', {matchesUserData});
    navigation.navigate('UserProfileDetailsScreen', {matchesUserData});
  };

  const renderItem = ({item}) => {
    const hasValidImage =
      item?.friendList?.profilePic &&
      item?.friendList?.profilePic !== 'null' &&
      item?.friendList?.profilePic.trim() !== '';

    // const profilePrivacy =
    //   item?.friendList?.privacySettingCustom?.profilePhotoPrivacy === true ||
    //   item?.friendList?.privacySettingCustom?.showPhotoToFriendsOnly === true;

    const profilePrivacy =
      (item?.friendList?.privacySettingCustom?.profilePhotoPrivacy === true ||
        item?.friendList?.privacySettingCustom?.showPhotoToFriendsOnly ===
          true) &&
      item?.friendsDetails?.status !== 'accepted';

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

    console.log(
      ' === subPlan ===> ',
      item?.friendList?.subscriptionDetails?.selectedPlan,
    );

    let crownTintColor = 'white'; // Default to white
    if (isGoldPlan) {
      crownTintColor = 'orange'; // Gold plan -> orange tint
    } else if (isSilverPlan) {
      crownTintColor = 'silver'; // Silver plan -> silver tint
    } else if (isPlatinumPlan) {
      crownTintColor = 'green'; // Platinum plan -> red tint
    }

    const userId = item?.friendList?._id;
    const unFrinendRequestId = item?.friendsDetails?._id;
    const AllDetailsPass = item;
    const profileImage = item?.friendList?.profilePic;

    const UniqueId = item?.friendList?.userUniqueId;
    const friendId = item?.friendList?._id;

    const firstName = item?.friendList?.firstName
      ? item?.friendList?.firstName.charAt(0).toUpperCase() +
        item?.friendList?.firstName.slice(1).toLowerCase()
      : '';

    const lastName = item?.friendList?.lastName
      ? item?.friendList?.lastName.charAt(0).toUpperCase() +
        item?.friendList?.lastName.slice(1).toLowerCase()
      : '';

    const name = item?.friendList?.name
      ? item?.friendList?.name.charAt(0).toUpperCase() +
        item?.friendList?.name.slice(1).toLowerCase()
      : '';

    const calculateAge = dob => {
      if (!dob) {
        return 'N/A';
      } // Handle missing date of birth
      const birthDate = new Date(dob);
      const difference = Date.now() - birthDate.getTime();
      const ageDate = new Date(difference);
      return Math.abs(ageDate.getUTCFullYear() - 1970);
    };

    const age = calculateAge(item?.friendList?.dateOfBirth);

    const height = item?.friendList?.height;

    const jobTittle = item?.friendList?.userProfessional?.jobTitle
      ? item?.friendList?.userProfessional?.jobTitle.charAt(0).toUpperCase() +
        item?.friendList?.userProfessional?.jobTitle.slice(1).toLowerCase()
      : '';

    const currentCity = item?.friendList?.address?.currentCity
      ? item?.friendList?.address?.currentCity.charAt(0).toUpperCase() +
        item?.friendList?.address?.currentCity.slice(1).toLowerCase()
      : '';

    const currentCountry = item?.friendList?.address?.currentCountry
      ? item?.friendList?.address?.currentCountry.charAt(0).toUpperCase() +
        item?.friendList?.address?.currentCountry.slice(1).toLowerCase()
      : '';

    const imageCount = Array.isArray(item?.friendList?.userProfilePic)
      ? item?.friendList?.userProfilePic?.length
      : 0;

    const userAllImage = Array.isArray(item?.friendList?.userProfilePic)
      ? item?.friendList?.userProfilePic.map(pic => pic.url)
      : [];

    // console.log(' === userAllImage ===> ', userAllImage);

    const starIconSource = item.shortlistId
      ? icons.black_check_icon
      : icons.black_start_icon;

    const userAllImageShare = () => {
      const allImages = {
        userAllImage,
      };
      // console.log(' === userAllImage ===> ', userAllImage);
      navigation.navigate('UserUploadImageFullScreen', {allImages});
    };

    const onThreeDotPress = item => {
      setSelectedFirstName(firstName || name);
      setSelectedUniqueId(UniqueId);
      setBlockedFriendId(friendId);
      setAllDataShare(AllDetailsPass);
      setSelectUserFriendId(userId);
      setSelectUserUnfriendId(unFrinendRequestId);
      setSelectedUser(item?.friendList || item);

      if (item?.friendsDetails?.status === 'accepted') {
        console.log('User is a friend');
        // You can also display an alert or perform any other action
        // Alert.alert('Friend Status', 'User is a friend');
        friendBottomSheet.current.open();
      } else {
        console.log('User is not a friend');
        // Alert.alert('Friend Status', 'User is not a friend');
        unFriendBottomSheet.current.open();
      }
    };

    return (
      <View style={styles.renderItemContainer}>
        <TouchableOpacity activeOpacity={1}>
          <View>
            {hasValidImage ? (
              <>
                <Image
                  source={{uri: item?.friendList?.profilePic}}
                  style={style.userImageStyle}
                />
                {profilePrivacy && (
                  <Image
                    source={icons.logLogo} // make sure you have a `lock` icon inside `icons`
                    style={{
                      position: 'absolute',
                      tintColor: '#fff',
                      resizeMode: 'contain',
                      width: hp(33),
                      height: hp(44),
                      alignSelf: 'center',
                      marginTop: hp(200),
                    }}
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
                  profileTexts={{fontSize: fontSize(60), marginTop: -80}}
                />
              </>
            )}

            <LinearGradient
              colors={['transparent', 'rgba(0, 0, 0, 0.9)']}
              style={styles.imageBorderBottomShadow}
            />

            <View style={styles.imageBottomDataContainer}>
              {item?.friendList?.isUserActive && (
                <View style={styles.onlineTextBody}>
                  <Text style={styles.onlineText}>Online</Text>
                </View>
              )}

              <View>
                <TouchableOpacity
                  onPress={() => {
                    handlePress(item);
                  }}>
                  <View style={{flexDirection: 'row', alignItems: 'center'}}>
                    <Text style={styles.nameText}>
                      {firstName || name} {lastName}
                    </Text>

                    {subPlan && (
                      <View
                        style={{
                          height: 22,
                          backgroundColor: crownTintColor,
                          marginLeft: 11,
                          borderRadius: 50,
                          flexDirection: 'row',
                          paddingHorizontal: 7,
                        }}>
                        <Image
                          source={icons.crownIcon}
                          style={{
                            width: 11,
                            height: 11,
                            tintColor: 'white',
                            alignSelf: 'center',
                            resizeMode: 'contain',
                          }}
                        />
                        <Text
                          style={{
                            color: 'white',
                            fontSize: fontSize(12),
                            fontWeight: 'bold',
                            alignSelf: 'center',
                            marginLeft: 3,
                          }}>
                          {planName}
                        </Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.detailsContainer}>
                    <Text style={styles.userDetailsTextStyle}>{age} yrs,</Text>
                    <Text style={styles.userDetailsTextStyle}> {height}</Text>

                    <View style={styles.verticalLineStyle} />

                    <Text style={styles.userDetailsTextStyle}>
                      {jobTittle || 'N/A'}
                    </Text>
                  </View>

                  <View style={styles.userDetailsDescriptionContainer}>
                    <Text style={styles.userDetailsTextStyle}>
                      {currentCity},
                    </Text>

                    <Text style={styles.userDetailsTextStyle}>
                      {' '}
                      {currentCountry}
                    </Text>
                  </View>
                </TouchableOpacity>

                <View style={styles.bottomImagesContainer}>
                  <Image
                    source={images.gradient_button_background_img}
                    style={styles.gradientImageBody}
                  />
                  <TouchableOpacity
                    activeOpacity={0.5}
                    onPress={() => {
                      openModal(item);
                    }}
                    style={styles.coupleImageContainer}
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
                          style={styles.coupleIcon}
                        />
                        <Text style={styles.matchesDataText}>
                          {item?.matchPercentage}% Match
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>

                  <View style={styles.bottomImagesSecondContainer}>
                    <TouchableOpacity
                      style={styles.counterImageContainer}
                      activeOpacity={0.5}
                      onPress={userAllImageShare}>
                      <Image
                        source={icons.new_camera_icon}
                        style={styles.cameraIcon}
                      />

                      <Text style={{color: colors.white}}>{imageCount}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => handleShortListPress(item)}
                      activeOpacity={0.5}
                      style={styles.starImageContainer}>
                      <Image source={starIconSource} style={styles.starIcon} />
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => {
                        onThreeDotPress(item);
                      }}
                      style={styles.threeDotContainer}>
                      <Image
                        source={icons.new_three_dot}
                        style={styles.threeDotImage}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  const toastConfigs = {
    AddShortlisted: ({text1}) => (
      <View style={styles.ToastMessageBodyContainer}>
        <Text style={styles.ToastMessageBodyContainerText}>{text1}</Text>
      </View>
    ),

    RemoveShortlisted: ({text1}) => (
      <View style={styles.ToastMessageBodyContainer}>
        <Text style={styles.ToastMessageBodyContainerText}>{text1}</Text>
      </View>
    ),

    Copied: ({text1}) => (
      <View style={styles.ToastMessageBodyContainer}>
        <Text style={styles.ToastMessageBodyContainerText}>{text1}</Text>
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

  const isShortlistedInModal = selectedItem?.isShortlisted !== false;

  const addToShortlist = async shortlistId => {
    try {
      const response = await fetch(
        `${BASE_URL}/api/v1/user/shortlist/create-shortlist`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ shortlistId }),
        },
      );
      const res = await response.json();
      if (response.ok) {
        Toast.show({
          type: 'AddShortlisted',
          text1: 'Profile has been shortlisted',
          visibilityTime: 1000,
        });
        setSelectedItem(prev => ({
          ...prev,
          _id: res?.data?.id || res?.data?._id || prev?._id,
          isShortlisted: true,
        }));
      }
    } catch (err) {
      console.error('Error adding to shortlist:', err);
    }
  };

  const handleShortlistFromModal = () => {
    if (isShortlistedInModal) {
      if (selectedItem) {
        handleShortListPress(selectedItem);
        setSelectedItem(prev => ({ ...prev, isShortlisted: false }));
      }
    } else {
      const targetUserId =
        selectedUser?.friendList?._id ||
        selectedUser?._id ||
        percentageMatchData?._id;
      if (targetUserId) {
        addToShortlist(targetUserId);
      }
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
    <View style={{backgroundColor: colors.white}}>
      <View style={styles.toastMessageDisplayContainer}>
        <Toast config={toastConfigs} />
      </View>

      {loading ? (
        <View style={styles.receivedShimmerContainer}>
          <ShimmerPlaceholder style={styles.receivedShimmerImageBody} />
          <View style={styles.receivedShimmerImageBodyInside}>
            <ShimmerPlaceholder style={styles.receivedShimmerName} />

            <View style={styles.receivedShimmerInsideOne}>
              <ShimmerPlaceholder style={styles.receivedShimmerData} />
            </View>

            <View style={styles.receivedShimmerButtonContainer}>
              <ShimmerPlaceholder style={styles.receivedShimmerButton} />
              <ShimmerPlaceholder style={styles.receivedShimmerButton} />
            </View>
          </View>
        </View>
      ) : data?.length === 0 ? (
        <View style={{marginTop: hp(250)}}>
          <View
            style={{
              alignItems: 'center',
              // marginTop: hp(200),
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
      ) : (
        <FlatList
          data={data}
          renderItem={renderItem}
          keyExtractor={(item, index) =>
            item?._id || item?.id || `item-${index}`
          }
          onEndReached={loadMoreData}
          onEndReachedThreshold={0.5}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.flatListContentContainer}
          ListFooterComponent={
            isFetchingMore ? (
              <View style={{alignItems: 'center', marginVertical: 10}}>
                <Text style={{color: 'black'}}>Loading Data..</Text>
              </View>
            ) : null
          }
        />
      )}

      {/*FRIEND BOTTOM SHEET */}

      <RBSheet
        ref={unFriendBottomSheet}
        height={hp(280)} // Height of the bottom sheet
        closeOnDragDown={true} // Allow closing the sheet by dragging it down
        customStyles={{
          container: {
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
          },
        }}>
        {/* Content inside the bottom sheet */}
        <View style={{flex: 1}}>
          <View style={{marginHorizontal: 30, marginTop: 20}}>
            <TouchableOpacity
              onPress={handleShare}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
              }}>
              <Image
                source={icons.share_icon}
                style={{
                  width: hp(17),
                  height: hp(17),
                  resizeMode: 'contain',
                  marginRight: hp(22),
                }}
              />
              <Text
                style={{
                  fontSize: fontSize(16),
                  lineHeight: hp(24),
                  fontFamily: fontFamily.poppins400,
                  color: colors.black,
                }}>
                Share Profile
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                onCopyIdPress(selectedUniqueId);
              }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: hp(20),
              }}>
              <Image
                source={icons.copy_id_card_icon}
                style={{
                  width: hp(17),
                  height: hp(17),
                  resizeMode: 'contain',
                  marginRight: hp(22),
                }}
              />
              <Text
                style={{
                  fontSize: fontSize(16),
                  lineHeight: hp(24),
                  fontFamily: fontFamily.poppins400,
                  color: colors.black,
                }}>
                Copy ID : {selectedUniqueId}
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
              // onPress={() => {
              //   sheetRef.current.close();
              // }}
              onPress={openBottomSheet}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: hp(20),
              }}>
              <Image
                source={icons.new_report_icon}
                style={{
                  width: hp(17),
                  height: hp(17),
                  resizeMode: 'contain',
                  marginRight: hp(22),
                  top: -8,
                }}
              />

              <View>
                <Text
                  style={{
                    fontSize: fontSize(16),
                    lineHeight: hp(24),
                    fontFamily: fontFamily.poppins400,
                    color: colors.black,
                  }}>
                  Report
                </Text>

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
                onUnfriendBottomSheetBlockPress(blockedFriendId);
              }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: hp(20),
              }}>
              <Image
                source={icons.block_icon}
                style={{
                  width: hp(17),
                  height: hp(17),
                  resizeMode: 'contain',
                  marginRight: hp(22),
                  top: -8,
                }}
              />

              <View>
                <Text
                  style={{
                    fontSize: fontSize(16),
                    lineHeight: hp(24),
                    fontFamily: fontFamily.poppins400,
                    color: colors.black,
                  }}>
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
          </View>
        </View>
      </RBSheet>

      {/*//BLOCK MODAL */}
      <Modal
        visible={isBlockModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsBlockModalVisible(false)}>
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
          }}>
          <View
            style={{
              width: wp(350),
              padding: 20,
              backgroundColor: 'white',
              borderRadius: 10,
              alignItems: 'center',
            }}>
            <Text
              style={{
                fontSize: fontSize(16),
                color: 'black',
                lineHeight: hp(24),
                fontFamily: fontFamily.poppins400,
                marginTop: 20,
              }}>
              Are you sure you want to
            </Text>
            <Text
              style={{
                fontSize: fontSize(16),
                color: 'black',
                lineHeight: hp(24),
                fontFamily: fontFamily.poppins400,
              }}>
              Block This User?
            </Text>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginTop: hp(30),
              }}>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleConfirmBlock}>
                <LinearGradient
                  colors={['#7045EB', '#4819CB']}
                  start={{x: 0, y: 0}}
                  end={{x: 1, y: 1}}
                  style={{
                    width: hp(122),
                    height: hp(50),
                    borderRadius: 50,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 20,
                  }}>
                  <Text
                    style={{
                      color: colors.white,
                      fontSize: fontSize(16),
                      lineHeight: hp(24),
                      fontFamily: fontFamily.poppins400,
                    }}>
                    Yes
                  </Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => {
                  setIsBlockModalVisible(false);
                }}>
                <LinearGradient
                  colors={['#0D4EB3', '#9413D0']}
                  style={{
                    width: wp(122),
                    height: hp(50),
                    borderRadius: 50,
                    borderWidth: 1,
                    justifyContent: 'center',
                    borderColor: 'transparent',
                  }}>
                  <View
                    style={{
                      borderRadius: 50, // <-- Inner Border Radius
                      flex: 1,
                      backgroundColor: colors.white,
                      justifyContent: 'center',
                      margin: isIOS ? 0 : 1,
                    }}>
                    <Text
                      style={{
                        textAlign: 'center',
                        backgroundColor: 'transparent',
                        color: colors.black,
                        margin: 10,
                        fontSize: fontSize(16),
                        lineHeight: hp(24),
                        fontFamily: fontFamily.poppins400,
                      }}>
                      No
                    </Text>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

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
          {/* Back button, only visible when a reason is selected or when in "About" section */}

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              marginTop: hp(24),
              alignItems: 'center',
              marginHorizontal: 17,
            }}>
            {(reportReasons.length > 0 || isAboutClicked) && (
              <TouchableOpacity
                onPress={handleBackArrow}
                style={{position: 'absolute', left: 0}}>
                {/*<Text style={styles.backButtonText}>Back</Text>*/}
                <Image
                  source={icons.back_arrow_icon}
                  style={{width: hp(18), height: hp(18)}}
                />
              </TouchableOpacity>
            )}

            <Text
              style={{
                color: colors.black,
                fontSize: fontSize(16),
                lineHeight: hp(24),
                fontFamily: fontFamily.poppins500,
              }}>
              Report
            </Text>
          </View>

          <View
            style={{
              width: '100%',
              height: 0.7,
              backgroundColor: '#E7E7E7',
              marginTop: hp(20),
            }}
          />

          <Text
            style={{
              textAlign: 'center',
              marginTop: hp(15),
              color: colors.black,
              fontSize: fontSize(16),
              lineHeight: hp(24),
              fontFamily: fontFamily.poppins500,
            }}>
            {questionText}
          </Text>

          {reportReasons.length < 1 && !isAboutClicked && (
            <View
              style={{
                alignItems: 'center',
                marginTop: hp(9),
              }}>
              <Text
                style={{
                  color: '#8F8F8F',
                  fontSize: fontSize(16),
                  lineHeight: hp(21),
                  fontFamily: fontFamily.poppins400,
                }}>
                Your identity will remain anonymous to the
              </Text>
              <Text
                style={{
                  color: '#8F8F8F',
                  fontSize: fontSize(16),
                  lineHeight: hp(21),
                  fontFamily: fontFamily.poppins400,
                }}>
                reported user.
              </Text>
            </View>
          )}

          {/* Show the list of reasons if there are any */}
          {isAboutClicked ? (
            // If "About" is clicked, show the TextInput and Submit button
            <View style={{marginTop: hp(28), marginHorizontal: 17}}>
              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: colors.black,
                  padding: 10,
                  marginBottom: 20,
                  borderRadius: 10,
                  height: hp(120),
                  textAlignVertical: 'top',
                }}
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
                  style={{
                    width: '100%',
                    height: hp(50),
                    borderRadius: 50,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    // justifyContent: 'space-between',
                  }}>
                  <Text
                    style={{
                      color: colors.white,
                      marginLeft: hp(20),
                      fontSize: fontSize(16),
                      lineHeight: hp(21),
                      fontFamily: fontFamily.poppins500,
                    }}>
                    Submit Report
                  </Text>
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
                <Text
                  style={{
                    marginTop: hp(25),
                    marginHorizontal: 17,
                    fontSize: fontSize(14),
                    lineHeight: hp(21),
                    fontFamily: fontFamily.poppins400,
                    color: colors.black,
                  }}>
                  {reason}
                </Text>
              </TouchableOpacity>
            ))
          ) : (
            <View style={{marginTop: hp(26), marginHorizontal: 17}}>
              <TouchableOpacity onPress={handleInappropriateContent}>
                <Text
                  style={{
                    color: colors.black,
                    fontSize: fontSize(14),
                    lineHeight: hp(21),
                    fontFamily: fontFamily.poppins400,
                  }}>
                  Inappropriate content
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{marginTop: hp(28)}}
                onPress={handleHarassmentOrBullying}>
                <Text
                  style={{
                    color: colors.black,
                    fontSize: fontSize(14),
                    lineHeight: hp(21),
                    fontFamily: fontFamily.poppins400,
                  }}>
                  Harassment or bullying.
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{marginTop: hp(28)}}
                onPress={handleFakeMisleadingProfile}>
                <Text
                  style={{
                    color: colors.black,
                    fontSize: fontSize(14),
                    lineHeight: hp(21),
                    fontFamily: fontFamily.poppins400,
                  }}>
                  Fake or misleading profile.
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{marginTop: hp(28)}}
                onPress={handleSpamPromotionalContent}>
                <Text
                  style={{
                    color: colors.black,
                    fontSize: fontSize(14),
                    lineHeight: hp(21),
                    fontFamily: fontFamily.poppins400,
                  }}>
                  Spam or promotional content.
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{marginTop: hp(28)}}
                onPress={handleScamsFraudulentActivity}>
                <Text
                  style={{
                    color: colors.black,
                    fontSize: fontSize(14),
                    lineHeight: hp(21),
                    fontFamily: fontFamily.poppins400,
                  }}>
                  Scams or fraudulent activity.
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{marginTop: hp(28)}}
                onPress={() => setIsAboutClicked(true)} // Handle About click
              >
                <Text
                  style={{
                    color: colors.black,
                    fontSize: fontSize(14),
                    lineHeight: hp(21),
                    fontFamily: fontFamily.poppins400,
                  }}>
                  Others
                </Text>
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
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
          }}>
          <View
            style={{
              backgroundColor: 'white',
              // padding: 20,
              borderRadius: 10,
              alignItems: 'center',
              width: '85%',
            }}>
            <Text
              style={{
                fontSize: fontSize(16),
                lineHeight: hp(24),
                fontFamily: fontFamily.poppins600,
                color: colors.black,
                textAlign: 'center',
                marginTop: hp(43),
              }}>
              Thank you for your report.
            </Text>

            <View style={{marginTop: hp(38), alignItems: 'center'}}>
              <Text
                style={{
                  fontSize: fontSize(14),
                  lineHeight: hp(21),
                  fontFamily: fontFamily.poppins400,
                  color: colors.black,
                }}>
                We’ll review it soon to help keep
              </Text>
              <Text
                style={{
                  textAlign: 'center',
                  fontSize: fontSize(14),
                  lineHeight: hp(21),
                  fontFamily: fontFamily.poppins400,
                  color: colors.black,
                }}>
                our community safe.
              </Text>
            </View>
            {/*<TouchableOpacity*/}
            {/*  style={{backgroundColor: '#007BFF', padding: 10, borderRadius: 5}}*/}
            {/*  onPress={handleCloseModal}>*/}
            {/*  <Text style={{color: 'white', fontSize: 16}}>Close</Text>*/}
            {/*</TouchableOpacity>*/}

            <TouchableOpacity
              activeOpacity={0.7}
              style={{marginTop: hp(38), marginBottom: hp(43)}}
              onPress={handleCloseModal}>
              <LinearGradient
                colors={['#7045EB', '#4819CB']}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 1.5}}
                style={{
                  width: hp(131),
                  height: hp(50),
                  borderRadius: 50,
                  // flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  // justifyContent: 'space-between',
                }}>
                <Text
                  style={{
                    color: colors.white,
                    fontSize: fontSize(16),
                    lineHeight: hp(24),
                    fontFamily: fontFamily.poppins400,
                  }}>
                  Okay
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <RBSheet
        ref={friendBottomSheet}
        height={hp(420)} // Height of the bottom sheet
        closeOnDragDown={true} // Allow closing the sheet by dragging it down
        customStyles={{
          container: {
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
          },
        }}>
        {/* Content inside the bottom sheet */}
        <View style={{flex: 1}}>
          <View style={{marginHorizontal: 30, marginTop: 20}}>
            <TouchableOpacity
              onPress={handleShare}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
              }}>
              <Image
                source={icons.share_icon}
                style={{
                  width: hp(17),
                  height: hp(17),
                  resizeMode: 'contain',
                  marginRight: hp(22),
                }}
              />
              <Text
                style={{
                  fontSize: fontSize(16),
                  lineHeight: hp(24),
                  fontFamily: fontFamily.poppins400,
                  color: colors.black,
                }}>
                Share Profile
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                onCopyIdPress(selectedUniqueId);
              }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: hp(20),
              }}>
              <Image
                source={icons.copy_id_card_icon}
                style={{
                  width: hp(17),
                  height: hp(17),
                  resizeMode: 'contain',
                  marginRight: hp(22),
                }}
              />
              <Text
                style={{
                  fontSize: fontSize(16),
                  lineHeight: hp(24),
                  fontFamily: fontFamily.poppins400,
                  color: colors.black,
                }}>
                Copy ID : {selectedUniqueId}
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
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: hp(20),
              }}>
              <Image
                source={icons.new_report_icon}
                style={{
                  width: hp(17),
                  height: hp(17),
                  resizeMode: 'contain',
                  marginRight: hp(22),
                  top: -8,
                }}
              />

              <View>
                <Text
                  style={{
                    fontSize: fontSize(16),
                    lineHeight: hp(24),
                    fontFamily: fontFamily.poppins400,
                    color: colors.black,
                  }}>
                  Report
                </Text>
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
                onUnfriendBottomSheetBlockPress(blockedFriendId);
              }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: hp(20),
              }}>
              <Image
                source={icons.block_icon}
                style={{
                  width: hp(17),
                  height: hp(17),
                  resizeMode: 'contain',
                  marginRight: hp(22),
                  top: -8,
                }}
              />
              <View>
                <Text
                  style={{
                    fontSize: fontSize(16),
                    lineHeight: hp(24),
                    fontFamily: fontFamily.poppins400,
                    color: colors.black,
                  }}>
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
              onPress={handleUnFriendProfilePress}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: hp(20),
              }}>
              <Image
                source={icons.unFriend_icon}
                style={{
                  width: hp(17),
                  height: hp(17),
                  resizeMode: 'contain',
                  marginRight: hp(22),
                  top: -8,
                }}
              />

              <View>
                <Text
                  style={{
                    fontSize: fontSize(16),
                    lineHeight: hp(24),
                    fontFamily: fontFamily.poppins400,
                    color: colors.black,
                  }}>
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
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: hp(20),
              }}>
              <Image
                source={icons.send_message_icon}
                style={{
                  width: hp(17),
                  height: hp(17),
                  resizeMode: 'contain',
                  marginRight: hp(22),
                  top: -8,
                }}
              />

              <View>
                <Text
                  style={{
                    fontSize: fontSize(16),
                    lineHeight: hp(24),
                    fontFamily: fontFamily.poppins400,
                    color: colors.black,
                  }}>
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

      {/* Modal for UnFriend confirmation */}
      <Modal
        visible={isUnFriendModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsUnFriendModalVisible(false)}>
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
          }}>
          <View
            style={{
              width: wp(320),
              padding: 20,
              backgroundColor: 'white',
              borderRadius: 10,
            }}>
            <View>
              <Text
                style={{
                  fontSize: fontSize(16),
                  color: 'black',
                  lineHeight: hp(24),
                  fontFamily: fontFamily.poppins400,
                  marginTop: hp(30),
                  textAlign: 'center',
                }}>
                Are yor sure want to unfriend?
              </Text>

              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  marginTop: hp(42),
                }}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={handleConfirmUnFriend}>
                  <LinearGradient
                    colors={['#2D46B9', '#8D1D8D']}
                    start={{x: 0, y: 0}}
                    end={{x: 1, y: 1}}
                    style={{
                      width: hp(122),
                      height: hp(50),
                      borderRadius: 50,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    <Text
                      style={{
                        color: colors.white,
                        fontSize: fontSize(16),
                        lineHeight: hp(24),
                        fontFamily: fontFamily.poppins400,
                      }}>
                      Yes
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={handleCancelUnFriend}>
                  <LinearGradient
                    colors={['#0D4EB3', '#9413D0']}
                    style={{
                      width: wp(122),
                      height: hp(50),
                      borderRadius: 50,
                      borderWidth: 1,
                      justifyContent: 'center',
                      borderColor: 'transparent',
                    }}>
                    <View
                      style={{
                        borderRadius: 50, // <-- Inner Border Radius
                        flex: 1,
                        backgroundColor: colors.white,
                        justifyContent: 'center',
                        margin: isIOS ? 0 : 1,
                      }}>
                      <Text
                        style={{
                          textAlign: 'center',
                          backgroundColor: 'transparent',
                          color: colors.black,
                          margin: 10,
                          fontSize: fontSize(16),
                          lineHeight: hp(24),
                          fontFamily: fontFamily.poppins400,
                        }}>
                        No
                      </Text>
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

const styles = StyleSheet.create({
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  image: {
    width: '100%',
    height: hp(449),
    borderRadius: 18,
    marginBottom: hp(13),
  },
  name: {
    fontSize: 16,
    color: 'black',
  },
  userDetailsTextStyle: {
    color: colors.white,
    fontSize: fontSize(11),
    lineHeight: hp(16),
    fontFamily: fontFamily.poppins400,
    marginRight: wp(2),
  },
  verticalLineStyle: {
    width: hp(1),
    backgroundColor: colors.gray,
    marginHorizontal: wp(10),
  },
  receivedShimmerContainer: {
    height: hp(449),
    marginHorizontal: 17,
  },
  receivedShimmerImageBody: {
    width: '100%',
    height: hp(449),
    borderRadius: 10,
    marginBottom: hp(13),
  },
  receivedShimmerImageBodyInside: {
    marginTop: -180,
    marginHorizontal: 17,
  },
  receivedShimmerName: {
    width: 100,
    height: 20,
  },
  receivedShimmerInsideOne: {
    marginTop: 10,
  },
  receivedShimmerData: {
    width: 100,
    height: 5,
  },
  receivedShimmerButtonContainer: {
    marginTop: 50,
    flexDirection: 'row',
  },
  receivedShimmerButton: {
    width: wp(142),
    height: hp(40),
    justifyContent: 'center',
    marginRight: 40,
  },
  toastMessageDisplayContainer: {
    flex: 1,
    zIndex: 99,
    position: 'absolute',
    alignSelf: 'center',
    top: -130,
  },
  ToastMessageBodyContainer: {
    backgroundColor: '#333333', // Toast background color
    borderRadius: 100,
    marginHorizontal: 20,
    width: wp(300),
    height: hp(55),
    justifyContent: 'center',
  },
  ToastMessageBodyContainerText: {
    color: 'white', // Toast text color
    fontSize: fontSize(16),
    textAlign: 'center',
    lineHeight: hp(24),
    fontFamily: fontFamily.poppins400,
  },
  flatListContentContainer: {
    paddingBottom: 200,
  },
  renderItemContainer: {
    marginHorizontal: 17,
  },
  imageBorderBottomShadow: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    width: '100%',
    height: '40%',
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    marginBottom: hp(13),
  },
  imageBottomDataContainer: {
    position: 'absolute',
    bottom: 35,
    width: '100%',
    marginLeft: wp(21),
  },
  onlineTextBody: {
    width: wp(34.8),
    height: hp(12),
    borderRadius: 5,
    backgroundColor: '#24FF00A8',
    justifyContent: 'center',
  },
  onlineText: {
    color: colors.black,
    fontSize: fontSize(9),
    lineHeight: hp(12),
    textAlign: 'center',
  },
  nameText: {
    color: colors.white,
    fontSize: fontSize(24),
    lineHeight: hp(36),
    fontFamily: fontFamily.poppins700,
    marginTop: hp(5),
  },
  detailsContainer: {
    flexDirection: 'row',
    marginTop: 3,
  },
  bottomImagesContainer: {
    marginTop: hp(15),
    flexDirection: 'row',
    alignItems: 'center',
  },
  gradientImageBody: {
    width: wp(105),
    height: hp(30),
    resizeMode: 'stretch',
    borderRadius: 50, // Adjust the radius as needed
    overflow: 'hidden', // Ensure rounded corners clip the image
  },
  coupleImageContainer: {
    position: 'absolute',
    left: 10,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  coupleIcon: {
    width: hp(16),
    height: hp(14),
    resizeMode: 'contain',
    tintColor: 'white',
  },
  matchesDataText: {
    color: 'white',
    marginLeft: wp(7),
    fontSize: fontSize(10),
    lineHeight: hp(15),
    fontFamily: fontFamily.poppins600,
    top: 1,
  },
  bottomImagesSecondContainer: {
    flexDirection: 'row',
    position: 'absolute',
    right: 35,
  },
  counterImageContainer: {
    width: hp(60),
    height: hp(30),
    backgroundColor: '#282727',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    marginHorizontal: 5,
  },
  cameraIcon: {
    width: 16,
    height: 16,
    resizeMode: 'contain',
    marginRight: wp(10),
  },
  starImageContainer: {
    width: hp(30),
    height: hp(30),
    backgroundColor: '#282727',
    borderRadius: 50,
  },
  starIcon: {
    width: hp(30),
    height: hp(30),
    resizeMode: 'contain',
  },
  threeDotContainer: {
    width: hp(30),
    height: hp(30),
    backgroundColor: '#282727',
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    marginHorizontal: 5,
  },
  threeDotImage: {
    width: 4,
    height: 14,
    tintColor: colors.white,
  },
  userDetailsDescriptionContainer: {
    flexDirection: 'row',
  },
  noFriendDataContaier: {
    alignItems: 'center',
    // marginTop: hp(200),
    // justifyContent: 'center',
  },
  noImage: {
    width: hp(44),
    height: hp(44),
    resizeMode: 'contain',
  },
  noFriendText: {
    color: colors.black,
    fontSize: fontSize(18),
    lineHeight: hp(27),
    marginTop: hp(12),
    fontFamily: fontFamily.poppins400,
  },
});

export default MatchesInSavedScreen;
