import { useRouter } from "next/router";
import React from "react";

const ParamsPage = () => {
  const router = useRouter();

  const params = router.query;
  const id = params.id;

  console.log(id);

  return (
    <div>
      ParamsPage {id}
    </div>
  );
};

export default ParamsPage;  